import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function RootPage() {
  const sessionCookie = (await cookies()).get('session')?.value;

  if (sessionCookie) {
    redirect('/dashboard');
  } else {
    redirect('/login');
  }
}
