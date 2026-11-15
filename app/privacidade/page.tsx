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
        <p className="text-xs text-muted-foreground mb-8">Última actualização: 15 de Novembro de 2026</p>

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
            <p>Recolhemos apenas os dados necessários ao funcionamento do serviço.</p>
            <p className="mt-2 font-semibold">Guardados nos nossos servidores:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li><strong>Conta:</strong> nome de utilizador, número de telefone e o teu PIN, guardado apenas em forma cifrada irreversível (hash) — nunca em texto;</li>
              <li><strong>Sessão:</strong> um cookie de sessão seguro (válido por 30 dias) que te mantém autenticado;</li>
              <li><strong>Plano Premium:</strong> registo de cada activação — método de pagamento, valor e referência do comprovativo;</li>
              <li><strong>Estudo offline (Premium):</strong> identificação técnica dos aparelhos autorizados (no máximo 2) e a data do último acesso;</li>
              <li><strong>Resultados (Premium):</strong> histórico de quizzes e simulados;</li>
              <li><strong>Estatísticas anónimas:</strong> nota e número de perguntas de cada simulado, sem as respostas, usadas para médias agregadas;</li>
              <li><strong>Registo de auditoria:</strong> acções do administrador sobre contas (ex: activação do Premium, reposição do PIN).</li>
            </ul>
            <p className="mt-2 font-semibold">Guardados apenas no teu aparelho:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>Progresso de leitura, notas, favoritos e preferências;</li>
              <li>O pacote de estudo offline (Premium), cifrado e ligado ao aparelho.</li>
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
              registo. O consentimento é registado com data e versão, e podes retirá-lo a qualquer momento
              contactando-nos (secção 9), o que implica a eliminação da tua conta.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">4. Finalidades do tratamento</h2>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Criar e autenticar a tua conta (nome de utilizador, telefone e PIN);</li>
              <li>Fornecer os serviços: matérias, quizzes, simulados e acompanhamento do estudo;</li>
              <li>Activar e gerir o Premium após confirmação manual do pagamento, e manter o registo contabilístico dos pagamentos;</li>
              <li>Proteger o conteúdo Premium (limite de aparelhos offline) e a segurança do serviço;</li>
              <li>Mostrar estatísticas agregadas e anónimas (ex: média dos simulados) e um ranking anónimo dos candidatos Premium, sem nomes nem telefones.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">5. Segurança dos dados</h2>
            <p>
              Aplicamos medidas técnicas e organizativas adequadas, incluindo: ligações cifradas (HTTPS/TLS),
              PIN guardado apenas em hash, bloqueio temporário após tentativas falhadas, acesso de
              administração restrito e registado, e cifra do conteúdo offline no aparelho.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">6. Conservação</h2>
            <p>
              Os dados da conta são conservados enquanto a conta existir. Quando pedes a eliminação, apagamos
              a conta e os dados associados, excepto os registos de pagamento e de auditoria, que podem ser
              conservados pelo período exigido pelas obrigações legais e contabilísticas, desligados do teu
              perfil. As estatísticas anónimas não permitem identificar-te.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">7. Subcontratantes e partilha de dados</h2>
            <p>
              Para prestar o serviço recorremos a fornecedores que actuam como subcontratantes, com obrigações
              de confidencialidade e segurança: o alojamento da aplicação e a base de dados em nuvem. O envio
              de comprovativos de pagamento e o suporte fazem-se pelo <strong>WhatsApp</strong>, sujeito à
              política de privacidade desse serviço. Não vendemos nem partilhamos os teus dados pessoais para
              fins comerciais.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">8. Direitos do titular</h2>
            <p>
              Nos termos da Lei n.º 22/11, tens direito a: aceder aos teus dados pessoais, exigir a sua
              rectificação, actualização ou eliminação, opor-te ao tratamento e retirar o consentimento.
              Estes direitos podem ser exercidos gratuitamente através dos contactos na secção 9.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2">9. Contacto</h2>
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