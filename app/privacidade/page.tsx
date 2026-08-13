import type { Metadata } from 'next';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description:
    'Política de Privacidade da plataforma Preparação Inteligente, em conformidade com a Lei n.º 22/11 de Angola (Lei de Protecção de Dados Pessoais).',
};

export default function PrivacidadePage() {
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
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Política de Privacidade</h1>
        <p className="text-xs text-muted-foreground mb-8">Última actualização: 13 de Agosto de 2026</p>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <section>
            <h2 className="text-base font-bold mb-2">1. Responsável pelo tratamento</h2>
            <p>
              A plataforma <strong>Preparação Inteligente</strong> (Luanda, Angola) é a responsável pelo
              tratamento dos dados pessoais recolhidos na aplicação, nos termos da{' '}
              <strong>Lei n.º 22/11, de 17 de Junho</strong> (Lei de Protecção de Dados Pessoais) e da
              legislação aplicável em Angola.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">2. Dados recolhidos e princípio da minimização</h2>
            <p>
              Aplicamos o princípio da minimização: apenas recolhemos os dados estritamente necessários ao
              funcionamento da conta. São recolhidos:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>
                <strong>Nome de utilizador</strong> — identificador único e público da conta (único na plataforma);
              </li>
              <li>
                <strong>Número de telefone</strong> — necessário para identificar de forma única a conta e para
                suporte/activação do serviço (único na plataforma);
              </li>
              <li>
                <strong>Dados de utilização</strong> — resultados de quizzes, progresso de estudo e dados de sessão,
                necessários ao funcionamento do serviço.
              </li>
            </ul>
            <p className="mt-2">
              <strong>Não recolhemos</strong> o número do Bilhete de Identidade nem outros documentos de
              identificação civil.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">3. Consentimento</h2>
            <p>
              O tratamento dos teus dados baseia-se no teu consentimento prévio, livre, específico, informado
              e inequívoco, manifestado ao aceitares os Termos de Utilização e esta Política no momento do
              registo ou entrada. O consentimento é registado com data e versão, e podes retirá-lo a qualquer
              momento contactando-nos (secção 8), o que poderá implicar a eliminação da tua conta.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">4. Finalidades do tratamento</h2>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Criar e autenticar a tua conta (telefone + nome de utilizador);</li>
              <li>Fornecer os serviços da plataforma: conteúdos, simulados e acompanhamento de estudo;</li>
              <li>Activar e gerir o acesso Premium após confirmação manual de pagamento;</li>
              <li>Garantir a segurança do serviço e cumprir obrigações legais.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">5. Segurança dos dados</h2>
            <p>
              Aplicamos medidas técnicas e organizativas adequadas, incluindo: transmissão de dados encriptada
              (HTTPS/TLS), controlo de acessos restrito ao administrador, registos de auditoria de acessos e
              alterações, e limitação de acesso à base de dados. Os dados são conservados apenas durante o
              período necessário às finalidades do serviço.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">6. Partilha de dados e alojamento</h2>
            <p>
              Os dados são alojados em servidores de terceiros (fornecedor de base de dados em nuvem) que
              actuam como subcontratantes, com obrigações contratuais de confidencialidade e segurança. Não
              vendemos nem partilhamos os teus dados pessoais com terceiros para fins comerciais.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">7. Direitos do titular</h2>
            <p>
              Nos termos da Lei n.º 22/11, tens direito a: aceder aos teus dados pessoais, exigir a sua
              rectificação, actualização ou eliminação, opor-te ao tratamento e retirar o consentimento.
              Estes direitos podem ser exercidos gratuitamente através dos contactos na secção 8.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">8. Contacto</h2>
            <p>
              Para exercer os teus direitos ou esclarecer dúvidas sobre esta Política: WhatsApp +244 932 359 808.
              Tens igualmente o direito de apresentar reclamação junto da{' '}
              <strong>Agência de Protecção de Dados (APD)</strong> de Angola.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground border-t border-border/60">
        © 2026 Preparação Inteligente · Luanda, Angola ·{' '}
        <Link href="/termos" className="text-primary underline underline-offset-2">Termos de Utilização</Link>
      </footer>
    </div>
  );
}