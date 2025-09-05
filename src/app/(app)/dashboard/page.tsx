'use client';

import { useCompany } from '@/contexts/CompanyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { selectedCompany, loading, companies } = useCompany();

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
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Nenhuma empresa encontrada</CardTitle>
            <CardDescription>
                Parece que você ainda não tem uma empresa. Crie uma para começar a usar o Nixcon Fiscal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button>
                Criar Nova Empresa
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
