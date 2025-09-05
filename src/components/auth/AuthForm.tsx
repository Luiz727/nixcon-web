'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader2, Nfc } from 'lucide-react';
import Link from 'next/link';
import { auth } from '@/lib/firebase-client'; // Use Firebase client
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification 
} from 'firebase/auth';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email vÃ¡lido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    if (mode === 'login') {
      try {
        await signInWithEmailAndPassword(auth, values.email, values.password);
        toast({ title: 'Login bem-sucedido!', description: 'Redirecionando...' });
        router.push('/dashboard');
        router.refresh();
      } catch (error: any) {
        toast({
          title: 'Erro de autenticaÃ§Ã£o',
          description: error.message, // Firebase provides descriptive error messages
          variant: 'destructive',
        });
      }
    } else { // signup mode
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;

        // Send verification email
        await sendEmailVerification(user);

        // Get the Firebase ID token
        const token = await user.getIdToken();

        // Call API route to create profile
        const profileResponse = await fetch('/api/profiles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ email: user.email }), // Send necessary user info
        });

        if (!profileResponse.ok) {
          const errorData = await profileResponse.json();
          // This will show the error from our API route
          throw new Error(errorData.error || 'Falha ao criar o perfil de usuÃ¡rio.');
        }

        toast({ 
          title: "Cadastro realizado!",
          description: "Enviamos um link de confirmaÃ§Ã£o para o seu e-mail.",
        });
        
        router.push('/login'); // Redirect to login after signup

      } catch (error: any) {
        toast({ 
          title: "Erro ao cadastrar",
          description: error.message,
          variant: "destructive"
        });
      }
    }

    setLoading(false);
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Nfc className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Nixcon Fiscal</h1>
          <p className="mt-2 text-muted-foreground">
            {mode === 'login' ? 'Bem-vindo de volta! FaÃ§a login na sua conta.' : 'Crie uma conta para comeÃ§ar.'}
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="seu@email.com" {...field} autoComplete="email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="â¢â¢â¢â¢â¢â¢â¢â¢" {...field} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Entrar' : 'Criar conta'}
            </Button>
          </form>
        </Form>
        <div className="text-center text-sm text-muted-foreground">
          {mode === 'login' ? (
            <>
              NÃ£o tem uma conta?{' '}
              <Link href="/auth/signup" className="font-medium text-primary hover:underline">
                Cadastre-se
              </Link>
            </>
          ) : (
            <>
              JÃ¡ tem uma conta?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                FaÃ§a login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
