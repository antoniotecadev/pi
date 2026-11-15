import type { Metadata } from 'next';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import AdminLoginForm from './components/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Acesso de Administrador',
  description: 'Entrada restrita ao administrador da plataforma Preparação Inteligente.',
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-125 pointer-events-none z-0">
        <div aria-hidden className="absolute top-10 left-1/4 w-80 h-80 bg-[radial-gradient(circle,rgba(27,58,107,0.10)_0%,transparent_70%)]" />
        <div aria-hidden className="absolute top-20 right-1/4 w-80 h-80 bg-[radial-gradient(circle,rgba(79,195,247,0.12)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <AppLogo size={38} />
          <span className="font-display text-lg font-bold text-primary">Preparação Inteligente</span>
        </div>

        <div className="bg-card border border-border rounded-3xl shadow-card overflow-hidden">
          <div className="p-6 sm:p-8">
            <h1 className="text-xl font-extrabold text-foreground mb-1">Acesso de Administrador</h1>
            <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
              Área restrita. As tentativas de acesso e as acções administrativas são registadas em auditoria.
            </p>
            <AdminLoginForm />
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          <Link href="/entrar" className="text-primary underline underline-offset-2 hover:opacity-80">
            Voltar ao login de utilizadores
          </Link>
        </p>
      </div>
    </div>
  );
}