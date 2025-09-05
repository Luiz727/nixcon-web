'use client';

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getCompaniesForUser } from '@/app/(app)/actions';

interface Company {
  id: string;
  name: string;
}

interface CompanyContextType {
  companies: Company[];
  selectedCompany: Company | null;
  selectCompany: (company: Company | null) => void;
  loading: boolean;
  refreshCompanies: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextType>({
  companies: [],
  selectedCompany: null,
  selectCompany: () => {},
  loading: true,
  refreshCompanies: async () => {},
});

export function CompanyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCompanies = useCallback(async () => {
    if (user) {
      setLoading(true);
      try {
        const userCompanies = await getCompaniesForUser();
        setCompanies(userCompanies);
        if (userCompanies.length > 0) {
          const storedCompanyId = localStorage.getItem('selectedCompanyId');
          const companyToSelect = userCompanies.find(c => c.id === storedCompanyId) || userCompanies[0];
          setSelectedCompany(companyToSelect);
          if (!localStorage.getItem('selectedCompanyId')) {
            localStorage.setItem('selectedCompanyId', companyToSelect.id);
          }
        } else {
          setSelectedCompany(null);
        }
      } catch (error) {
        console.error("Failed to fetch companies:", error);
        setCompanies([]);
        setSelectedCompany(null);
      } finally {
        setLoading(false);
      }
    } else if (!user && !loading) {
      setCompanies([]);
      setSelectedCompany(null);
      setLoading(false);
    }
  }, [user, loading]);

  useEffect(() => {
    refreshCompanies();
  }, [refreshCompanies]);

  const selectCompany = (company: Company | null) => {
    setSelectedCompany(company);
    if (company) {
      localStorage.setItem('selectedCompanyId', company.id);
    } else {
      localStorage.removeItem('selectedCompanyId');
    }
  };

  return (
    <CompanyContext.Provider value={{ companies, selectedCompany, selectCompany, loading, refreshCompanies }}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);
