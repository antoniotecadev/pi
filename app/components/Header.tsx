"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Header: React.FC = () => {
  const pathname = usePathname();

  return (
    <header className="w-full border-b border-border bg-background/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
              <img src="/assets/images/app-icon.png" alt="logo" className="w-6 h-6" />
            </div>
            <span className="font-bold text-lg">Preparação Inteligente</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link href="/onboarding-contest-selection-screen" className="text-sm text-muted-foreground hover:text-foreground">
              Explorar
            </Link>

            <Link href="/entrar" className={`ml-3 inline-flex items-center px-4 py-2 rounded-lg font-semibold transition-colors ${pathname === '/entrar' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:bg-primary/10'}`}>
              Entrar
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
