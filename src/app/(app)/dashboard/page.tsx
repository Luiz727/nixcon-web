'use client';

import { useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useAuth } from '@/contexts/AuthContext'; // Import useAuth to get the token
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Loader2, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast'; // CORRECTED: Import useToast from the correct path

export default function DashboardPage() {
  const { user } = useAuth();
  const { selectedCompany, loading, refreshCompanies } = useCompany();
  const { toast } = useToast(); // CORRECTED: Get the toast function from the hook
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreateCompany(event: React.FormEvent) {
    event.preventDefault();
    if (!newCompanyName.trim() || !user) return;

    setIsCreating(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newCompanyName.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falha ao criar empresa.');
      }
      
      const newCompany = await response.json();

      toast({ 
        title: "Sucesso!",
        description: `A empresa "${newCompany.name}" foi criada.`
      });

      await refreshCompanies(); // Refresh the company list
      setNewCompanyName('');
      setIsDialogOpen(false);

    } catch (error) {
      console.error(error);
      toast({ 
        title: "Erro", 
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-lg border border-dashed p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : selectedCompany ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-6 w-6" />
              {selectedCompany.name}
            </CardTitle>
            <CardDescription>Visão geral da sua empresa selecionada.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Bem-vindo ao painel da {selectedCompany.name}. Aqui você poderá gerenciar todas as informações fiscais.</p>
             {/* TODO: Add more dashboard components here */}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Bem-vindo ao Nixcon Fiscal!</CardTitle>
            <CardDescription>
                Parece que você ainda não tem uma empresa. Crie uma para começar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4"/>
                  Criar Nova Empresa
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Criar Nova Empresa</DialogTitle>
                  <DialogDescription>
                    Preencha os dados para criar sua nova empresa. Clique em salvar quando terminar.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateCompany}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Nome
                      </Label>
                      <Input 
                        id="name" 
                        placeholder="Minha Empresa LTDA" 
                        className="col-span-3" 
                        value={newCompanyName}
                        onChange={(e) => setNewCompanyName(e.target.value)}
                        disabled={isCreating}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={!newCompanyName.trim() || isCreating}>
                      {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Salvar
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
