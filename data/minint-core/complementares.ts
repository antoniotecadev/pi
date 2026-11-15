import type { QuizQuestion, ReaderChapterContent } from '@/lib/content-types';
import { q } from './types';

/**
 * Capítulos complementares do concurso MININT (6.º a 8.º), revistos em
 * 2026-11 para remover erros factuais da versão anterior (remédios
 * constitucionais brasileiros, princípios "LIMPE", prazos de prescrição
 * sem fonte, DNIC como órgão da PNA, 18 províncias).
 */

export const complementaryChapters: ReaderChapterContent[] = [
  {
    id: 'minint-cap-02',
    numero: 6,
    titulo: 'Polícia Nacional: Actuação Policial e Direitos Humanos',
    duracao: '20 min',
    conteudo: `
A Polícia Nacional de Angola (PNA) é o principal serviço executivo directo do MININT. Este capítulo aprofunda a sua natureza, a sua organização e as regras de actuação que se esperam de qualquer efectivo.

**1. Natureza**

A Constituição define a Polícia Nacional como uma instituição nacional policial, permanente, regular e apartidária, organizada na base da hierarquia e da disciplina. Está incumbida da protecção e do asseguramento policial do país, no estrito respeito pela Constituição, pelas leis e pelos direitos e liberdades fundamentais dos cidadãos. É dirigida pelo Comandante-Geral e integra o Ministério do Interior.

**2. Atribuições**

- Garantir a ordem, a segurança e a tranquilidade públicas.
- Proteger as pessoas e os bens.
- Prevenir a criminalidade e colaborar com o Ministério Público e com o SIC na sua repressão.
- Fiscalizar e regular o trânsito rodoviário.
- Vigiar a linha de fronteira (Polícia de Guarda Fronteiras). O controlo migratório nos postos de fronteira é do SME.
- Proteger individualidades, instalações e objectivos estratégicos.

**3. Organização territorial**

Comando-Geral, depois Comandos Provinciais (um em cada província; o país tem 21 províncias desde a Divisão Político-Administrativa de 2024), depois Comandos Municipais, depois Esquadras e Postos Policiais. A investigação criminal especializada já não é uma direcção da PNA: cabe ao SIC, serviço executivo directo do MININT.

**4. Princípios de actuação**

- Legalidade: o agente só actua com base na lei.
- Necessidade e proporcionalidade: as medidas de polícia e o uso da força limitam-se ao estritamente necessário.
- Imparcialidade e apartidarismo: tratamento igual de todos os cidadãos, sem influência partidária.
- Respeito pela dignidade humana e pelos direitos fundamentais.
- Responsabilidade: o agente responde pelos seus actos.

**5. Padrões internacionais de direitos humanos**

A actividade policial angolana orienta-se também por instrumentos das Nações Unidas, como o Código de Conduta para os Funcionários Responsáveis pela Aplicação da Lei (1979) e os Princípios Básicos sobre a Utilização da Força e de Armas de Fogo (1990). Segundo estes instrumentos:
- A força só é usada quando estritamente necessária e na medida exigida pelo cumprimento do dever.
- As armas de fogo são um recurso excepcional: só se admitem perante uma ameaça iminente de morte ou de ferimento grave, quando meios menos extremos se mostrem insuficientes.
- A tortura e os tratamentos cruéis, desumanos ou degradantes são absolutamente proibidos e nenhuma ordem superior os justifica (CRA, art. 60.º).

**6. Direitos da pessoa detida**

A Constituição (art. 63.º) garante a quem é privado da liberdade, entre outros, o direito de ser informado das razões da detenção e dos seus direitos, de constituir advogado e de comunicar com um familiar ou pessoa da sua confiança. O detido deve ser apresentado ao magistrado competente dentro do prazo legal, de 48 horas segundo o Código de Processo Penal. Contra a detenção ilegal existe a providência de habeas corpus (CRA, art. 68.º).
`.trim(),
  },
  {
    id: 'minint-cap-03',
    numero: 7,
    titulo: 'Disciplina nas Forças e Serviços de Segurança',
    duracao: '15 min',
    conteudo: `
A disciplina é, a par da hierarquia, um dos pilares das forças e serviços do MININT. Cada órgão (PNA, SIC, SME, SPCB, SP) tem o seu estatuto e regime disciplinar próprios, aprovados por diploma específico, mas todos assentam nos mesmos princípios gerais.

**1. Infracção disciplinar**

É infracção disciplinar o facto culposo, isto é, praticado com dolo ou negligência, que viola algum dos deveres do efectivo. Exemplos de deveres: obediência, assiduidade, zelo, sigilo, correcção, isenção, apresentação e aprumo.

**2. Princípios do procedimento disciplinar**

- Legalidade: só podem ser aplicadas as sanções previstas na lei, pelos órgãos competentes.
- Presunção de inocência: o arguido presume-se inocente até à decisão final.
- Direito de audiência e defesa (contraditório): nenhuma sanção pode ser aplicada sem que o arguido seja ouvido e possa defender-se. A falta de audiência gera a invalidade do procedimento.
- Proporcionalidade: a sanção deve ser adequada à gravidade da infracção e à culpa do infractor.
- Direito de recurso: o arguido pode impugnar a decisão, nos termos legais.

**3. Graduação da sanção**

Na escolha e medida da sanção ponderam-se as circunstâncias atenuantes (por exemplo, bom comportamento anterior ou confissão espontânea) e agravantes (por exemplo, reincidência ou prática em serviço com prejuízo para terceiros). As sanções vão das mais leves, de natureza correctiva (como a repreensão), às mais graves, de natureza expulsiva, que fazem cessar o vínculo. A lista exacta, os prazos de prescrição e as entidades competentes constam do regulamento disciplinar de cada órgão.

**4. Relação com outras responsabilidades**

A responsabilidade disciplinar é independente da responsabilidade criminal e da civil. O mesmo facto, por exemplo a agressão a um cidadão durante uma detenção, pode dar origem a processo disciplinar, a processo-crime e à obrigação de indemnizar.
`.trim(),
  },
  {
    id: 'minint-cap-04',
    numero: 8,
    titulo: 'Lei da Probidade Pública (Lei n.º 3/10)',
    duracao: '18 min',
    conteudo: `
A Lei da Probidade Pública (Lei n.º 3/10, de 29 de Março) estabelece as regras de conduta dos agentes públicos, com o objectivo de proteger o património público, garantir a transparência e prevenir a corrupção.

**1. Âmbito**

A lei aplica-se aos agentes públicos em sentido amplo: titulares de cargos políticos, magistrados, gestores públicos e funcionários e agentes da Administração Pública, incluindo os efectivos do MININT.

**2. Deveres essenciais**

- Agir com honestidade e lealdade ao interesse público.
- Imparcialidade: não favorecer nem prejudicar ninguém e declarar impedimentos.
- Respeito pelo património público: usar os bens do Estado apenas para fins de serviço.
- Sigilo sobre informações obtidas em razão das funções.

**3. Proibições**

- Solicitar ou aceitar ofertas, presentes, vantagens ou benefícios em razão das funções.
- Usar o cargo para obter vantagens para si, familiares ou terceiros.
- Participar em decisões em que tenha interesse pessoal (conflito de interesses).

**4. Declaração de bens**

Os agentes públicos abrangidos (titulares de cargos políticos, magistrados, gestores públicos e funcionários ligados à contratação pública, entre outros) apresentam a declaração de bens e rendimentos:
- No início de funções, até 30 dias após a tomada de posse ou nomeação.
- De 2 em 2 anos, como actualização periódica obrigatória.
- No termo de funções, até 30 dias após a cessação, ou sempre que haja uma alteração patrimonial relevante.

A declaração serve para detectar enriquecimento injustificado. O incumprimento injustificado da entrega ou actualização é punível com demissão ou destituição do cargo, sem prejuízo de outras sanções.

**5. Consequências da violação**

A violação dos deveres de probidade pode gerar:
- Responsabilidade disciplinar, até à demissão.
- Responsabilidade civil, com reposição dos valores e indemnização.
- Responsabilidade criminal: os crimes de corrupção, peculato, tráfico de influência, abuso de poder e outros estão hoje previstos no Código Penal (Lei n.º 38/20) e são punidos com pena de prisão.
`.trim(),
  },
];

const M6 = 'minint-cap-02';
const M7 = 'minint-cap-03';
const M8 = 'minint-cap-04';

export const complementaryQuizzes: Record<string, QuizQuestion[]> = {
  [M6]: [
    q(M6, '01', 'facil', 'A Polícia Nacional de Angola integra qual ministério?',
      ['Ministério da Defesa Nacional', 'Ministério do Interior', 'Ministério da Justiça e dos Direitos Humanos', 'Ministério da Administração do Território'], 'b',
      'A Polícia Nacional é um dos cinco serviços executivos directos do Ministério do Interior (DP n.º 32/18).',
      'Organização do MININT'),
    q(M6, '02', 'media', 'O controlo migratório (entrada e saída de pessoas) nos postos de fronteira cabe:',
      ['À Polícia de Intervenção Rápida', 'Ao Serviço de Migração e Estrangeiros', 'Aos Comandos Municipais da PNA', 'Ao SIC'], 'b',
      'O controlo migratório é do SME. A Polícia de Guarda Fronteiras, unidade da PNA, vigia a linha de fronteira entre os postos.',
      'Atribuições da PNA e do SME'),
    q(M6, '03', 'media', 'Segundo os Princípios Básicos da ONU, o uso de armas de fogo pela polícia só é admissível:',
      ['Para dispersar qualquer manifestação', 'Perante ameaça iminente de morte ou ferimento grave, quando meios menos extremos sejam insuficientes', 'Sempre que um suspeito fuja', 'Por ordem verbal de qualquer superior'], 'b',
      'As armas de fogo são um recurso excepcional, limitado à protecção da vida e da integridade física perante ameaça iminente, quando outros meios não bastem.',
      'Princípios Básicos da ONU sobre a Utilização da Força e de Armas de Fogo (1990)'),
    q(M6, '04', 'media', 'A tortura de um detido, mesmo por ordem de um superior:',
      ['É admissível em casos de terrorismo', 'É absolutamente proibida e a ordem superior não a justifica', 'É permitida se o detido confessar', 'Depende de autorização do Comandante Provincial'], 'b',
      'A CRA (art. 60.º) proíbe a tortura e os tratamentos cruéis, desumanos ou degradantes. A obediência hierárquica não abrange ordens criminosas.',
      'CRA, art. 60.º'),
    q(M6, '05', 'media', 'Qual destes é um direito da pessoa detida?',
      ['Ser mantida incomunicável por tempo indeterminado', 'Ser informada das razões da detenção e dos seus direitos e constituir advogado', 'Prescindir de apresentação a magistrado', 'Ser julgada pela própria polícia'], 'b',
      'A CRA (art. 63.º) garante ao detido o direito de ser informado das razões da detenção e dos seus direitos, de constituir advogado e de comunicar com familiar ou pessoa de confiança.',
      'CRA, art. 63.º'),
    q(M6, '06', 'dificil', 'A investigação especializada da criminalidade grave e organizada é hoje assegurada:',
      ['Por uma Direcção Nacional de Investigação Criminal dentro da PNA', 'Pelo SIC, serviço executivo directo do MININT', 'Pelas Forças Armadas', 'Pelos Comandos Municipais'], 'b',
      'A antiga DNIC, que funcionava dentro da Polícia Nacional, deu lugar ao Serviço de Investigação Criminal (SIC), hoje um serviço executivo directo do MININT.',
      'Organização do MININT'),
  ],
  [M7]: [
    q(M7, '01', 'media', 'Uma infracção disciplinar é:',
      ['Qualquer crime previsto no Código Penal', 'O facto culposo do efectivo que viola algum dos seus deveres funcionais', 'Uma queixa apresentada por um cidadão', 'Uma ordem ilegal de um superior'], 'b',
      'A infracção disciplinar é a violação culposa (com dolo ou negligência) de deveres funcionais. Pode ou não constituir também crime.',
      'Regime disciplinar: noção de infracção'),
    q(M7, '02', 'media', 'Pode aplicar-se uma sanção disciplinar sem ouvir o arguido?',
      ['Sim, se a infracção for evidente', 'Não; o direito de audiência e defesa é obrigatório', 'Sim, nas infracções leves', 'Sim, por decisão do Comandante'], 'b',
      'O contraditório (direito de audiência e defesa) é um princípio essencial do procedimento disciplinar. A sua falta torna o procedimento inválido.',
      'Princípios do procedimento disciplinar'),
    q(M7, '03', 'media', 'A escolha de uma sanção adequada à gravidade da infracção e à culpa do infractor decorre do princípio da:',
      ['Proporcionalidade', 'Publicidade', 'Territorialidade', 'Gratuitidade'], 'a',
      'Pela proporcionalidade, a sanção deve corresponder à gravidade da infracção e à culpa, tendo em conta as atenuantes e agravantes.',
      'Graduação da sanção'),
    q(M7, '04', 'facil', 'Qual destas é uma circunstância agravante típica numa infracção disciplinar?',
      ['Confissão espontânea', 'Bom comportamento anterior', 'Reincidência', 'Reparação voluntária do dano'], 'c',
      'A reincidência agrava a responsabilidade. A confissão espontânea, o bom comportamento anterior e a reparação do dano são atenuantes.',
      'Graduação da sanção'),
    q(M7, '05', 'dificil', 'Um agente que agride um cidadão durante uma detenção pode responder:',
      ['Apenas disciplinarmente', 'Apenas criminalmente', 'Disciplinar, criminal e civilmente, de forma independente', 'Apenas perante o Tribunal Constitucional'], 'c',
      'As responsabilidades disciplinar, criminal e civil são independentes. O mesmo facto pode originar as três.',
      'Relação entre responsabilidades'),
  ],
  [M8]: [
    q(M8, '01', 'media', 'A Lei da Probidade Pública (Lei n.º 3/10) aplica-se:',
      ['Apenas aos membros do Governo', 'Aos agentes públicos em sentido amplo, incluindo funcionários e efectivos do MININT', 'Apenas aos magistrados', 'Apenas às empresas privadas'], 'b',
      'A lei abrange os agentes públicos em sentido amplo: titulares de cargos políticos, magistrados, gestores públicos e funcionários e agentes da Administração.',
      'Lei n.º 3/10: âmbito'),
    q(M8, '02', 'facil', 'Segundo as regras de probidade, um agente público pode aceitar ofertas em razão das suas funções?',
      ['Sim, se forem de pequeno valor e em dinheiro', 'Não; é proibido solicitar ou aceitar vantagens em razão das funções', 'Sim, se o chefe autorizar', 'Sim, fora do horário de serviço'], 'b',
      'A Lei n.º 3/10 proíbe solicitar ou aceitar ofertas, presentes ou vantagens em razão das funções, para garantir a isenção do agente.',
      'Lei n.º 3/10: proibições'),
    q(M8, '03', 'media', 'A declaração de bens e rendimentos prevista na Lei da Probidade Pública serve sobretudo para:',
      ['Calcular o salário do funcionário', 'Permitir detectar enriquecimento injustificado', 'Registar a morada do funcionário', 'Atribuir subsídios'], 'b',
      'Comparando o património no início e no fim das funções, é possível detectar acréscimos patrimoniais injustificados.',
      'Lei n.º 3/10: declaração de bens'),
    q(M8, '04', 'dificil', 'Os crimes de corrupção, peculato e tráfico de influência estão hoje previstos:',
      ['Apenas na Constituição', 'No Código Penal (Lei n.º 38/20), puníveis com pena de prisão', 'Só em regulamentos internos', 'Na Lei de Bases da Protecção Civil'], 'b',
      'O Código Penal de 2020 tipifica os crimes contra o exercício de funções públicas, puníveis com pena de prisão, sem prejuízo da responsabilidade disciplinar e civil.',
      'Código Penal, Lei n.º 38/20'),
    q(M8, '05', 'media', 'Usar a viatura do Estado para transportar familiares em passeios viola sobretudo o dever de:',
      ['Assiduidade', 'Respeito pelo património público', 'Sigilo', 'Pontualidade'], 'b',
      'Os bens públicos destinam-se exclusivamente ao serviço. O uso para fins pessoais viola a probidade e o respeito pelo património público.',
      'Lei n.º 3/10: deveres'),
  ],
};
