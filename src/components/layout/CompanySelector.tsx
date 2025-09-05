'use client';

import { useCompany } from '@/contexts/CompanyContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2 } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

export default function CompanySelector() {
  const { companies, selectedCompany, selectCompany, loading } = useCompany();

  if (loading && companies.length === 0) {
    return <Skeleton className="h-10 w-48" />;
  }

  const handleValueChange = (companyId: string) => {
    const company = companies.find((c) => c.id === companyId) || null;
    selectCompany(company);
  };

  return (
    <Select value={selectedCompany?.id ?? ''} onValueChange={handleValueChange} disabled={companies.length === 0 || loading}>
      <SelectTrigger className="w-full min-w-[200px] md:w-auto">
        <div className="flex items-center gap-2 truncate">
          <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
          <SelectValue placeholder="Selecione uma empresa" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {companies.map((company) => (
          <SelectItem key={company.id} value={company.id}>
            {company.name}
          </SelectItem>
        ))}
        {companies.length === 0 && !loading && (
          <div className="p-2 text-center text-sm text-muted-foreground">Nenhuma empresa.</div>
        )}
      </SelectContent>
    </Select>
  );
}
