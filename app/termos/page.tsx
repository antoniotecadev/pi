import type { Metadata } from 'next';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';

export const metadata: Metadata = {
  title: 'Termos de Utilização',
  description:
    'Termos de Utilização da plataforma Preparação Inteligente — concursos públicos em Angola.',
};

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-md border-b border-border px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <Link href="/" className="flex items-center gap-2">
          <AppLogo size={36} />
          <span className="font-display text-base sm:text-lg font-bold text-primary">
            Preparação Inteligente
          </span>
        </Link>
        <Link
          href="/entrar"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
        >
          Entrar
        </Link>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Termos de Utilização</h1>
        <p className="text-xs text-muted-foreground mb-8">Última actualização: 13 de Agosto de 2026</p>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <section>
            <h2 className="text-base font-bold mb-2">1. Aceitação dos termos</h2>
            <p>
              Ao criar uma conta ou aceder à plataforma <strong>Preparação Inteligente</strong>, aceitas os
              presentes Termos de Utilização e a{' '}
              <Link href="/privacidade" className="text-primary underline underline-offset-2">Política de Privacidade</Link>.
              Se não concordares, não deves utilizar a plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">2. Serviço</h2>
            <p>
              A plataforma disponibiliza materiais de estudo, simulados, leitor inteligente de legislação e
              ferramentas de acompanhamento de desempenho para candidatos a concursos públicos em Angola.
              O acesso Premium é validado manualmente pelo administrador após confirmação de pagamento.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">3. Conta e responsabilidades</h2>
            <p>
              És responsável pela confidencialidade do teu nome de utilizador e do teu número de telefone.
              Cada conta é pessoal e intransmissível. O nome de utilizador é único: não podem existir duas
              contas com o mesmo nome de utilizador nem com o mesmo número de telefone.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">4. Utilização correcta</h2>
            <p>
              Não é permitido: partilhar credenciais de acesso, revender ou distribuir os conteúdos, tentar
              aceder a contas de terceiros, ou utilizar a plataforma para fins ilegais ou fraudulentos.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">5. Pagamentos e Premium</h2>
            <p>
              Os pagamentos são efectuados fora da plataforma (Multicaixa Express, transferência bancária,
              Unitel Money, PayPal). A activação Premium é confirmada manualmente pelo administrador após
              a verificação do comprovativo. O acesso Premium é válido durante o ciclo do concurso.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">6. Suspensão de contas</h2>
            <p>
              A plataforma pode suspender ou eliminar contas que violem estes termos, sem prejuízo das
              obrigações legais aplicáveis.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">7. Dados pessoais</h2>
            <p>
              O tratamento de dados pessoais é regulado pela{' '}
              <Link href="/privacidade" className="text-primary underline underline-offset-2">Política de Privacidade</Link>{' '}
              e pela Lei n.º 22/11, de 17 de Junho (Lei de Protecção de Dados Pessoais de Angola).
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">8. Alterações aos termos</h2>
            <p>
              Estes termos podem ser actualizados. A versão em vigor será sempre a publicada nesta página.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">9. Contacto</h2>
            <p>
              Dúvidas sobre estes termos ou sobre os teus dados pessoais: suporte via WhatsApp +244 932 359 808.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground border-t border-border/60">
        © 2026 Preparação Inteligente · Luanda, Angola ·{' '}
        <Link href="/privacidade" className="text-primary underline underline-offset-2">Política de Privacidade</Link>
      </footer>
    </div>
  );
}