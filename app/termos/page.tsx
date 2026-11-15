import type { Metadata } from 'next';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import { PREMIUM_PRICE } from '@/lib/premium';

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
        <p className="text-xs text-muted-foreground mb-8">Última actualização: 15 de Novembro de 2026</p>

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
              A plataforma disponibiliza matérias de estudo, perguntas comentadas, simulados e ferramentas de
              acompanhamento do desempenho para candidatos a concursos públicos em Angola. Neste momento, o
              conteúdo revisto é o do concurso do <strong>MININT</strong>; os restantes concursos estão em
              preparação.
            </p>
            <p className="mt-2">
              A Preparação Inteligente é uma plataforma independente de estudo e <strong>não tem qualquer
              ligação ao Ministério do Interior, ao Governo de Angola ou à organização dos concursos</strong>.
              O conteúdo baseia-se na Constituição e na legislação em vigor, mas pode conter erros ou ficar
              desactualizado; consulta sempre os diplomas oficiais e o edital. A utilização da plataforma não
              garante a aprovação em nenhum concurso.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">3. Conta e responsabilidades</h2>
            <p>
              És responsável pela confidencialidade do teu <strong>PIN</strong>: não o partilhes com ninguém.
              Se o esqueceres, o suporte pode repô-lo depois de confirmar a tua identidade.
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
              O Premium custa <strong>{PREMIUM_PRICE}, em pagamento único</strong>, e é válido durante o ciclo do
              concurso em curso, isto é, até à conclusão desse concurso. Os pagamentos são efectuados fora da
              plataforma (Multicaixa Express, Unitel Money, transferência bancária ou PayPal) e o comprovativo
              é enviado pelo WhatsApp do suporte. A activação é feita manualmente pelo administrador, na tua
              conta, após a verificação do comprovativo.
            </p>
            <p className="mt-2">
              O estudo offline do Premium funciona em até <strong>2 aparelhos</strong> por conta; o conteúdo
              descarregado fica cifrado e ligado a cada aparelho. Pedidos de reembolso são analisados pelo
              suporte, caso a caso.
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