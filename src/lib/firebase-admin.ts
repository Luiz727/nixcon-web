// src/lib/firebase-admin.ts
import admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(process.env.NIXCON_FISCAL_SERVICE_ACCOUNT as string)),
    });
  } catch (error) {
    console.log('Firebase admin initialization error', error);
  }
}

export const initAdmin = () => {
    // This is just to ensure the file is evaluated and the admin app is initialized.
};

export default admin;
