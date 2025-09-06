
// Temporarily disabling the main function to test the deployment process.
// import { onUserCreate } from "firebase-functions/v2/auth";
// import { initializeApp } from "firebase-admin/app";
// import { Pool } from "pg";
// import { setGlobalOptions } from "firebase-functions/v2";

// setGlobalOptions({ region: "us-central1" });
// initializeApp();
// const pool = new Pool({
//   user: process.env.DB_USER,
//   host: process.env.DB_HOST,
//   database: process.env.DB_NAME,
//   password: process.env.DB_PASS,
//   port: Number(process.env.DB_PORT) || 5432,
// });
// export const syncuserprofile = onUserCreate(async (event) => {
//   // ... implementation commented out
// });

// Exporting only the test function
export * from "./hello";

