import { Pool } from 'pg';

// This pool will be used by server-side components and actions
// to connect to your PostgreSQL database.
// The connection string should be stored in your environment variables.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // When deploying to a production environment like Cloud Run, you might need
  // to configure it to use the Cloud SQL Auth Proxy or SSL connections.
  // The setup depends on your VPC connector configuration.
});
