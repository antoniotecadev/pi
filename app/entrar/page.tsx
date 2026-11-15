import type { Metadata } from 'next';
import Link from 'next/link';
import EntryForm from './components/EntryForm';
import AppLogo from '@/components/ui/AppLogo';

export const metadata: Metadata = {
  title: 'Entrar',
  description:
    'Entra com o teu número do bilhete de identidade e recebe o código por SMS para aceder à tua conta na Preparação Inteligente.',
};

export default function EntrarPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-125 pointer-events-none z-0">
        <div aria-hidden className="absolute top-10 left-1/4 w-80 h-80 bg-[radial-gradient(circle,rgba(27,58,107,0.10)_0%,transparent_70%)]" />
        <div aria-hidden className="absolute top-20 right-1/4 w-80 h-80 bg-[radial-gradient(circle,rgba(79,195,247,0.12)_0%,transparent_70%)]" />
      </div>

      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <Link href="/" className="flex items-center gap-2">
          <AppLogo size={36} />
          <span className="font-display text-base sm:text-lg font-bold text-primary">
            Preparação Inteligente
          </span>
        </Link>
        <Link
          href="/onboarding-contest-selection-screen"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
        >
          Explorar concursos
        </Link>
      </header>

      <main className="flex-1 flex flex-col justify-center py-10 relative z-10">
        <div className="text-center mb-8 px-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Entra e continua a tua preparação
          </h1>
        </div>
        <EntryForm />
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground border-t border-border/60">
        Ao entrares, o teu histórico de estudos e resultados ficam guardados na tua conta.{' '}
        <Link href="/termos" className="text-primary underline underline-offset-2">Termos</Link> ·{' '}
        <Link href="/privacidade" className="text-primary underline underline-offset-2">Privacidade</Link> ·{' '}
        <Link href="/admin-login" className="text-primary underline underline-offset-2">Acesso de administrador</Link>
      </footer>
    </div>
  );
}