import CompanySelector from './CompanySelector';
import UserNav from '@/components/auth/UserNav';
import { Nfc } from 'lucide-react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-auto flex items-center">
          <Link href="/dashboard" className="mr-6 flex items-center space-x-2">
            <Nfc className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block">Nixcon Fiscal</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <CompanySelector />
          <UserNav />
        </div>
      </div>
    </header>
  );
}
