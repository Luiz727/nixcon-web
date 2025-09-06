import * as admin from 'firebase-admin';

// Define a interface para a conta de serviço para ter um tipo seguro.
interface ServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
  universe_domain: string;
}

// Singleton para a instância do app do Firebase
let firebaseAdminApp: admin.app.App | null = null;

/**
 * Inicializa o Firebase Admin SDK de forma segura (padrão Singleton).
 * Garante que a inicialização ocorra apenas uma vez, independentemente de quantas vezes
 * a função seja chamada em diferentes partes do aplicativo.
 * @returns A instância do app do Firebase Admin.
 */
function initializeFirebaseAdmin(): admin.app.App {
  // Se a instância já existe, retorna ela imediatamente.
  if (firebaseAdminApp) {
    return firebaseAdminApp;
  }

  // Se já houver apps inicializados (pode acontecer em alguns ambientes),
  // usa o primeiro app da lista como nossa instância singleton.
  if (admin.apps.length > 0) {
    console.log('Firebase Admin: Reutilizando app existente.');
    firebaseAdminApp = admin.apps[0] as admin.app.App;
    return firebaseAdminApp;
  }

  // Se não, procede com a inicialização, mas apenas se a variável de ambiente existir.
  const serviceAccountValue = process.env.NIXCON_FISCAL_SERVICE_ACCOUNT;

  if (serviceAccountValue) {
    try {
      console.log('Firebase Admin: Tentando inicializar uma nova instância...');
      const serviceAccount: ServiceAccount = JSON.parse(serviceAccountValue);

      firebaseAdminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });

      console.log('Firebase Admin: Inicializado com sucesso.');
      return firebaseAdminApp;
    } catch (error) {
      console.error('Firebase Admin: ERRO FATAL ao parsear ou inicializar a conta de serviço.', error);
      // Em caso de falha, lançamos um erro para interromper a execução que depende do admin.
      throw new Error('Falha na inicialização do Firebase Admin SDK.');
    }
  } else {
    // Se a variável de ambiente não for encontrada no runtime, é um erro crítico de configuração.
    console.error('Firebase Admin: ERRO CRÍTICO - A variável de ambiente NIXCON_FISCAL_SERVICE_ACCOUNT não foi encontrada.');
    throw new Error('Configuração de servidor incompleta: Credencial do Firebase Admin ausente.');
  }
}

// Exporta uma função getter para o serviço de autenticação.
// A inicialização só acontece na primeira vez que `adminAuth` for acessado.
export const getAdminAuth = (): admin.auth.Auth => {
  return initializeFirebaseAdmin().auth();
};

// Exemplo para outros serviços, se necessário no futuro.
// export const getAdminFirestore = (): admin.firestore.Firestore => {
//   return initializeFirebaseAdmin().firestore();
// };
