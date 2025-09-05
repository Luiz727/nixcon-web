import { cert, getApps, initializeApp, App } from 'firebase-admin/app';

let adminApp: App;

export async function initAdmin() {
  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return adminApp;
  }
  
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.');
  }

  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY as string
  );

  adminApp = initializeApp({
    credential: cert(serviceAccount),
  });

  return adminApp;
}
