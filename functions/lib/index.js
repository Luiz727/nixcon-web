"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncuserprofile = void 0;
const identity_1 = require("firebase-functions/v2/identity");
const app_1 = require("firebase-admin/app");
const pg_1 = require("pg");
const v2_1 = require("firebase-functions/v2");
// Set global options for the region if needed
(0, v2_1.setGlobalOptions)({ region: "us-central1" });
(0, app_1.initializeApp)();
// Initialize pg Pool
// Ensure these environment variables are set in your Cloud Function's runtime environment
const pool = new pg_1.Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST, // For Cloud SQL, this is typically the private IP address
    database: process.env.DB_NAME,
    password: process.env.DB_PASS,
    port: Number(process.env.DB_PORT) || 5432,
});
exports.syncuserprofile = (0, identity_1.beforeUserCreated)(async (event) => {
    const { uid, email } = event.data;
    if (!email) {
        console.log(`User ${uid} has no email, skipping profile creation.`);
        return;
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // 1. Insert into profiles
        const profileInsertResult = await client.query("INSERT INTO profiles (firebase_uid, email) VALUES ($1, $2) RETURNING id", [uid, email]);
        const newProfileId = profileInsertResult.rows[0].id;
        // 2. Create a default company
        const userDisplayName = event.data.displayName || email.split("@")[0];
        const defaultCompanyName = `Empresa de ${userDisplayName}`;
        const companyInsertResult = await client.query("INSERT INTO companies (name) VALUES ($1) RETURNING id", [defaultCompanyName]);
        const newCompanyId = companyInsertResult.rows[0].id;
        // 3. Create the association in user_companies
        await client.query("INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)", [newProfileId, newCompanyId, "admin"]);
        await client.query("COMMIT");
        console.log(`Successfully created profile, company, and association for user ${uid}.`);
    }
    catch (error) {
        await client.query("ROLLBACK");
        console.error(`Error syncing user ${uid}:`, error);
        // To ensure data consistency, we can't delete the user here because this trigger runs *before* creation.
        // Instead, we prevent the user from being created by throwing the error.
        // The user will see a generic error message on the client and can try signing up again.
        throw new Error(`Failed to create user profile in database: ${error}`);
    }
    finally {
        client.release();
    }
});
//# sourceMappingURL=index.js.map