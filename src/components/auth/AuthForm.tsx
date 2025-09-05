'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Nfc, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';
import { useCompany } from '@/contexts/CompanyContext';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { refreshCompanies } = useCompany();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!auth) {
        toast({
            title: 'Erro de Configuração',
            description: 'A autenticação do Firebase não foi inicializada corretamente.',
            variant: 'destructive',
        });
        setLoading(false);
        return;
    }
    try {
      const userCredential =
        mode === 'login'
          ? await signInWithEmailAndPassword(auth, values.email, values.password)
          : await createUserWithEmailAndPassword(auth, values.email, values.password);

      const idToken = await userCredential.user.getIdToken();

      await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      
      if (mode === 'signup') {
         toast({
            title: 'Conta criada com sucesso!',
            description: 'Estamos preparando sua empresa. Isso pode levar um momento.',
         });
         // Give time for the cloud function to run
         setTimeout(() => {
            refreshCompanies().then(() => {
                router.push('/dashboard');
                router.refresh();
            })
         }, 3000); 
      } else {
         toast({
            title: 'Login bem-sucedido!',
            description: 'Redirecionando...',
         });
         await refreshCompanies();
         router.push('/dashboard');
         router.refresh();
      }

    } catch (error: any) {
      let message = 'Ocorreu um erro. Tente novamente.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = 'Email ou senha inválidos.';
      } else if (error.code === 'auth/email-already-in-use') {
        message = 'Este email já está em uso.';
      }
      toast({
        title: 'Erro de autenticação',
        description: message,
        variant: 'destructive',
      });
      setLoading(false);
    } 
    // Do not set loading to false here for success cases, as page will redirect
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
            <Nfc className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-4 text-3xl font-bold tracking-tight">Nixcon Fiscal</h1>
            <p className="mt-2 text-muted-foreground">
              {mode === 'login' ? 'Bem-vindo de volta! Faça login na sua conta.' : 'Crie uma conta para começar.'}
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
                    <Input type="password" placeholder="••••••••" {...field} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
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
              Não tem uma conta?{' '}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Cadastre-se
              </Link>
            </>
          ) : (
            <>
              Já tem uma conta?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Faça login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
