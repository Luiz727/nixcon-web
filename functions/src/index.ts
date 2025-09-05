import { onUserCreate } from "firebase-functions/v2/auth";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { Pool } from "pg";
import { setGlobalOptions } from "firebase-functions/v2";

// Set global options for the region if needed
setGlobalOptions({ region: "us-central1" });

initializeApp();

// Initialize pg Pool
// Ensure these environment variables are set in your Cloud Function's runtime environment
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST, // For Cloud SQL, this is typically the private IP address
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: Number(process.env.DB_PORT) || 5432,
});

export const syncuserprofile = onUserCreate(async (event) => {
  const { uid, email } = event.data;
  
  if (!email) {
    console.log(`User ${uid} has no email, skipping profile creation.`);
    return;
  }

  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");

    // 1. Insert into profiles
    const profileInsertResult = await client.query(
      "INSERT INTO profiles (firebase_uid, email) VALUES ($1, $2) RETURNING id",
      [uid, email]
    );
    const newProfileId = profileInsertResult.rows[0].id;
    
    // 2. Create a default company
    const userDisplayName = event.data.displayName || email.split("@")[0];
    const defaultCompanyName = `Empresa de ${userDisplayName}`;
    
    const companyInsertResult = await client.query(
      "INSERT INTO companies (name) VALUES ($1) RETURNING id",
      [defaultCompanyName]
    );
    const newCompanyId = companyInsertResult.rows[0].id;

    // 3. Create the association in user_companies
    await client.query(
      "INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)",
      [newProfileId, newCompanyId, "admin"]
    );
    
    await client.query("COMMIT");
    console.log(`Successfully created profile, company, and association for user ${uid}.`);

  } catch (error) {
    await client.query("ROLLBACK");
    console.error(`Error syncing user ${uid}:`, error);
    // To ensure data consistency, we delete the Firebase user if the DB transaction fails.
    // This allows the user to try signing up again.
    try {
      await getAuth().deleteUser(uid);
      console.log(`Rolled back transaction and deleted user ${uid} due to error.`);
    } catch (deleteError) {
      console.error(`Failed to delete user ${uid} after DB error:`, deleteError);
    }
    
    throw error; // Re-throw to signal failure to the Functions runtime
  } finally {
    client.release();
  }
});
