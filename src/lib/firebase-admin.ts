'''
// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

// This is the service account JSON you provided earlier as an environment variable.
const serviceAccount = JSON.parse(
  process.env.NIXCON_FISCAL_SERVICE_ACCOUNT as string
);

// Initialize the app if it's not already initialized.
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

// Export the auth service to be used in our API routes.
export const auth = admin.auth();
'''