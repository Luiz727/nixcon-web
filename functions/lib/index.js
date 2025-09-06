"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncuserprofile = void 0;
const auth_1 = require("firebase-functions/v2/auth");
const app_1 = require("firebase-admin/app");
const pg_1 = require("pg");
const v2_1 = require("firebase-functions/v2");
// Set global options for the region
(0, v2_1.setGlobalOptions)({ region: "us-central1" });
(0, app_1.initializeApp)();
// Initialize pg Pool
// Ensure these environment variables are set in your Cloud Function's runtime environment
const pool = new pg_1.Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASS,
    port: Number(process.env.DB_PORT) || 5432,
});
// This function triggers *after* a new user is created in Firebase Authentication.
exports.syncuserprofile = (0, auth_1.onUserCreate)(async (event) => {
    const { uid, email } = event.data;
    if (!email) {
        console.log(`User ${uid} has no email, skipping profile creation.`);
        return;
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // 1. Insert into profiles table, linking it with the Firebase UID.
        const profileInsertResult = await client.query("INSERT INTO profiles (id, email) VALUES ($1, $2) RETURNING id", [uid, email]);
        const newProfileId = profileInsertResult.rows[0].id;
        // 2. Create a default company for the new user.
        const userDisplayName = event.data.displayName || email.split("@")[0];
        const defaultCompanyName = `Empresa de ${userDisplayName}`;
        const companyInsertResult = await client.query("INSERT INTO companies (name) VALUES ($1) RETURNING id", [defaultCompanyName]);
        const newCompanyId = companyInsertResult.rows[0].id;
        // 3. Create the association in the user_companies table, making the user an admin of their new company.
        await client.query("INSERT INTO user_companies (profile_id, company_id, role) VALUES ($1, $2, $3)", [newProfileId, newCompanyId, "admin"]);
        await client.query("COMMIT");
        console.log(`Successfully created profile, company, and association for user ${uid}.`);
    }
    catch (error) {
        await client.query("ROLLBACK");
        // Log the error in detail. Do not re-throw, as this would cause a retry loop.
        // The user already exists in Auth, but profile creation failed. This needs to be monitored.
        console.error(`FATAL: Error syncing user ${uid}. Database transaction rolled back.`, error);
    }
    finally {
        client.release();
    }
});
//# sourceMappingURL=index.js.map