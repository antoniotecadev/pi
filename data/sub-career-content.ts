// ──────────────────────────────────────────────────────────────
// sub-career-content.ts
// Conteúdos pedagógicos, quizzes e knowledge gaps organizados
// por sub-carreira (MINSA, MED, MININT)
// ──────────────────────────────────────────────────────────────

import 'server-only';

import type {
  SubCareerChapter,
  SubCareerQuizQuestion,
  SubCareerKnowledgeGap,
  SubCareerData,
} from '@/lib/content-types';

// ──────────────────────────────────────────────────────────────
// 1. INTERFACES (definidos em lib/content-types.ts)
// ──────────────────────────────────────────────────────────────

// ──────────────────────────────────────────────────────────────
// 2. MINSA - MÉDICO GERAL
// ──────────────────────────────────────────────────────────────

const minsaMedicoGeralChapters: SubCareerChapter[] = [
  {
    id: 'minsa-medico-cap-01', numero: 1,
    titulo: 'Deontologia Médica e Código de Ética',
    duracao: '25 min',
    conteudo: `
**Deontologia Médica em Angola**

A Deontologia Médica é o conjunto de deveres, princípios e normas éticas que regulam a conduta profissional dos médicos em Angola. O Código de Ética da Ordem dos Médicos de Angola estabelece os padrões de comportamento exigidos.

**I. PRINCÍPIOS FUNDAMENTAIS DA ÉTICA MÉDICA**

**Beneficência:** O médico deve actuar sempre no melhor interesse do doente, promovendo o seu bem-estar e saúde.

**Não-maleficência:** Primum non nocere — primeiro, não causar dano. O médico deve evitar intervenções que possam causar mais mal do que bem.

**Autonomia:** O doente tem o direito de tomar decisões informadas sobre o seu próprio corpo e tratamento.

**Justiça:** Os recursos de saúde devem ser distribuídos de forma equitativa, sem discriminação.

**II. SIGILO MÉDICO**

O segredo médico é um dever fundamental e obrigação legal. O médico não pode revelar informações obtidas no exercício da sua profissão, excepto nos seguintes casos:
- Consentimento expresso do doente
- Dever legal de denúncia (crimes de conhecimento obrigatório)
- Notificação obrigatória de doenças transmissíveis
- Perigo para terceiros ou para a saúde pública

**III. CONSENTIMENTO INFORMADO**

O consentimento informado é um processo contínuo de comunicação que inclui:
- Informação sobre o diagnóstico e prognóstico
- Explicação das opções de tratamento disponíveis
- Riscos e benefícios de cada intervenção
- Direito de recusar tratamento
- Direito de revogar o consentimento a qualquer momento

**IV. RELAÇÃO MÉDICO-PACIENTE**

A relação médico-paciente baseia-se na confiança mútua, respeito e comunicação clara. O médico deve tratar o doente com dignidade, comunicar de forma clara, respeitar a confidencialidade e evitar qualquer forma de discriminação.
`.trim()
  },
  {
    id: 'minsa-medico-cap-02', numero: 2,
    titulo: 'Saúde Pública em Angola e SNS',
    duracao: '30 min',
    conteudo: `
**Saúde Pública em Angola**

**I. SISTEMA NACIONAL DE SAÚDE (SNS) DE ANGOLA**

O SNS angolano está organizado em três níveis:

**Nível Central:** Ministério da Saúde (MINSA) — definição de políticas, normas e estratégias nacionais.

**Nível Provincial:** Direcções Provinciais de Saúde — coordenação regional.

**Nível Municipal:** Direcções Municipais de Saúde — gestão local dos serviços de saúde.

**II. REDE SANITÁRIA**

- Hospitais Centrais e Especializados (nível terciário)
- Hospitais Gerais Provinciais (nível secundário)
- Hospitais Municipais
- Centros de Saúde
- Postos Médicos
- Unidades Móveis de Saúde

**III. PRINCIPAIS PROGRAMAS NACIONAIS DE SAÚDE**

- Programa Nacional de Controlo da Malária: ACT, mosquiteiros, pulverização
- Programa Nacional de Luta contra o HIV/SIDA: TARV, PrEP, PTVI
- Programa Nacional de Controlo da Tuberculose: DOT, GeneXpert
- Programa Alargado de Vacinação (PAV): BCG, VOP, Pentavalente, Sarampo, Febre Amarela

**IV. INDICADORES EPIDEMIOLÓGICOS**

- Mortalidade infantil: ~49/1.000 nados-vivos
- Esperança média de vida: 62 anos
- Prevalência de HIV em adultos: ~2%
- Malária: principal causa de morbilidade e mortalidade no país
`.trim()
  },
  {
    id: 'minsa-medico-cap-03', numero: 3,
    titulo: 'Grandes Endemias — Malária, VIH e Tuberculose',
    duracao: '35 min',
    conteudo: `
**Grandes Endemias em Angola**

**I. MALÁRIA**

Principal causa de morbilidade e mortalidade em Angola.

**Agente Etiológico:** Plasmodium falciparum (>90% dos casos).

**Diagnóstico:** TDR, gota espessa e esfregaço (padrão ouro).

**Tratamento:**
- Não complicada: Artemeter-Lumefantrina (ACT) via oral 3 dias
- Malária grave: Artesunato IV (2,4 mg/kg): 0h, 12h, 24h, depois diário
- Na gravidez: ACT a partir do 2º trimestre

**Prevenção:** Mosquiteiros impregnados (MILD), pulverização intra-domiciliária, quimioprofilaxia em grupos de risco.

**II. VIH/SIDA**

Prevalência estimada em ~2% na população adulta (15-49 anos).

**Diagnóstico:** Testes rápidos (algoritmo nacional: T1 → T2 → T3 confirmatório), carga viral, CD4.

**TARV - Esquema de 1ª linha:** Tenofovir + Lamivudina + Dolutegravir (TLD).
**Profilaxia transmissão vertical:** TARV durante gravidez e aleitamento.

**III. TUBERCULOSE**

**Diagnóstico:** Baciloscopia, GeneXpert MTB/RIF, cultura.

**Tratamento TB sensível:** 2 meses RHZE + 4 meses RH (DOT).
**TB resistente:** Esquemas prolongados com fármacos de 2ª linha.
**Co-infecção TB/HIV:** TARV inicia 2 semanas após início do tratamento TB.
`.trim()
  },
  {
    id: 'minsa-medico-cap-04', numero: 4,
    titulo: 'Emergências Médicas e Suporte Avançado de Vida',
    duracao: '30 min',
    conteudo: `
**Emergências Médicas e Suporte Avançado de Vida**

**I. SUPORTE BÁSICO DE VIDA (SBV)**

Cadeia de sobrevivência: 1) Reconhecimento precoce → 2) Pedido de ajuda → 3) Compressões de qualidade → 4) Ventilação e desfibrilhação → 5) Cuidados pós-reanimação.

**Relação compressão:ventilação:** 30:2
**Frequência:** 100-120/minuto
**Profundidade:** 5-6 cm

**II. RITMOS DESFIBRILHÁVEIS**

**FV/TVSP:** Desfibrilhação precoce (bifásica 150-200J), Adrenalina 1mg a cada 3-5 min, Amiodarona 300mg.

**III. AVC - ABORDAGEM INICIAL**

**Sinais FAST:** Face (desvio), Arm (fraqueza), Speech (disfasia), Time.
**TAC craniana urgente, janela de trombólise:** 4,5h.

**IV. CHOQUE - ABCDE**

**Tipos:** Hipovolémico, Cardiogénico, Distributivo (séptico, anafilático), Obstrutivo.
**Abordagem:** ABCDE, acesso venoso ×2, fluidoterapia, Noradrenalina (vasopressor de 1ª linha no choque séptico).
`.trim()
  },
  {
    id: 'minsa-medico-cap-05', numero: 5,
    titulo: 'Farmacologia Clínica e Prescrição Racional',
    duracao: '25 min',
    conteudo: `
**Farmacologia Clínica e Prescrição Racional**

**I. PRESCRIÇÃO RACIONAL - 6 ETAPAS**

1. Definir diagnóstico
2. Definir objectivo terapêutico
3. Seleccionar grupo terapêutico
4. Seleccionar medicamento específico
5. Prescrever (dose, via, frequência, duração)
6. Monitorizar e avaliar

**II. FARMACOCINÉTICA**

- Absorção: VO, IV, IM, SC, tópica, rectal, inalatória
- Distribuição: volume de distribuição, ligação proteica
- Metabolismo: hepático (CYP450), efeito de 1ª passagem
- Eliminação: renal (principal), biliar, pulmonar

**III. ANTIBIOTICOTERAPIA RACIONAL**

- Penicilinas: gram-positivos, estreptococos
- Cefalosporinas: 1ªG (gram+) a 3ªG (gram-)
- Macrólidos: respiratório, atípicos
- Quinolonas: gram-negativos, urinário
- Aminoglicosídeos: gram-negativos graves

**IV. INTERACÇÕES MEDICAMENTOSAS RELEVANTES**

- Varfarina + AINEs → risco hemorrágico
- IECA + AINEs → insuficiência renal
- Estatinas + macrólidos → rabdomiólise
- Metotrexato + cotrimoxazol → mielossupressão
`.trim()
  },
];

const minsaMedicoGeralQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minsa-medico-q-01',
    pergunta: 'Qual princípio ético determina que o médico deve actuar no melhor interesse do doente?',
    opcoes: [
      { id: 'a', texto: 'Não-maleficência' },
      { id: 'b', texto: 'Beneficência' },
      { id: 'c', texto: 'Autonomia' },
      { id: 'd', texto: 'Justiça' },
    ],
    correta: 'b',
    explicacao: 'A Beneficência obriga o médico a actuar no melhor interesse do doente, promovendo o seu bem-estar e saúde.',
  },
  {
    id: 'minsa-medico-q-02',
    pergunta: 'Em Angola, o tratamento de 1ª linha para malária não complicada é:',
    opcoes: [
      { id: 'a', texto: 'Cloroquina oral por 7 dias' },
      { id: 'b', texto: 'Artemeter-Lumefantrina (ACT) por 3 dias' },
      { id: 'c', texto: 'Artesunato IV por 24 horas' },
      { id: 'd', texto: 'Primaquina oral por 14 dias' },
    ],
    correta: 'b',
    explicacao: 'A Artemeter-Lumefantrina (ACT) é o tratamento de 1ª linha para malária não complicada em Angola, administrado por 3 dias.',
  },
  {
    id: 'minsa-medico-q-03',
    pergunta: 'No SBV, a relação compressão:ventilação no adulto com dois reanimadores é:',
    opcoes: [
      { id: 'a', texto: '15:2' },
      { id: 'b', texto: '30:2' },
      { id: 'c', texto: '20:2' },
      { id: 'd', texto: '5:1' },
    ],
    correta: 'b',
    explicacao: 'A relação compressão:ventilação recomendada é de 30:2, com frequência de 100-120 compressões por minuto.',
  },
  {
    id: 'minsa-medico-q-04',
    pergunta: 'Qual dos seguintes é um sinal de alerta de AVC segundo a escala FAST?',
    opcoes: [
      { id: 'a', texto: 'Febre alta e cefaleia' },
      { id: 'b', texto: 'Desvio da comissura labial' },
      { id: 'c', texto: 'Dor torácica com irradiação' },
      { id: 'd', texto: 'Edema dos membros inferiores' },
    ],
    correta: 'b',
    explicacao: 'O desvio da comissura labial é um sino da escala FAST (Face) para identificação precoce de AVC.',
  },
  {
    id: 'minsa-medico-q-05',
    pergunta: 'Na tuberculose sensível, o esquema terapêutico standard é:',
    opcoes: [
      { id: 'a', texto: '6 meses de Isoniazida em monoterapia' },
      { id: 'b', texto: '2 meses RHZE + 4 meses RH' },
      { id: 'c', texto: '4 meses RHZE + 2 meses RH' },
      { id: 'd', texto: '9 meses de Rifampicina isolada' },
    ],
    correta: 'b',
    explicacao: 'O esquema standard para TB sensível é 2 meses RHZE + 4 meses RH, sempre sob DOT.',
  },
  {
    id: 'minsa-medico-q-06',
    pergunta: 'O consentimento informado deve ser obtido:',
    opcoes: [
      { id: 'a', texto: 'Apenas em cirurgias de alto risco' },
      { id: 'b', texto: 'Sempre que houver intervenção diagnóstica ou terapêutica' },
      { id: 'c', texto: 'Apenas quando o doente solicitar' },
      { id: 'd', texto: 'Exclusivamente em ensaios clínicos' },
    ],
    correta: 'b',
    explicacao: 'O consentimento informado é obrigatório para qualquer acto médico, seja diagnóstico ou terapêutico.',
  },
];

const minsaMedicoGeralGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minsa-medico-gap-01',
    subject: 'Deontologia Médica',
    topicName: 'Sigilo Médico e Excepções Legais',
    accuracy: 35,
    totalQuestions: 20,
    correctAnswers: 7,
    errorReason: 'Confusão entre as excepções legais ao sigilo médico. Dificuldade em distinguir o dever de denúncia criminal da notificação obrigatória.',
    recommendedAction: 'Estudar o Código de Ética da Ordem dos Médicos de Angola, Art. 50.º, e praticar com casos concretos de quebra de sigilo.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-medico-drill-01',
        question: 'Em qual das seguintes situações o sigilo médico pode ser excepcionalmente quebrado?',
        options: [
          'Quando a família do doente solicita informações',
          'Quando o empregador pede o relatório médico',
          'Em caso de notificação obrigatória de doença transmissível',
          'Quando o médico deseja publicar o caso clínico',
        ],
        correctIndex: 2,
        explanation: 'A notificação obrigatória de doenças transmissíveis é uma excepção legal ao sigilo médico.',
      },
    ],
  },
  {
    id: 'minsa-medico-gap-02',
    subject: 'Emergências Médicas',
    topicName: 'Abordagem Inicial do Choque Séptico',
    accuracy: 42,
    totalQuestions: 15,
    correctAnswers: 6,
    errorReason: 'Dificuldade na sequência ABCDE e na administração de fluidos e vasopressores no choque séptico.',
    recommendedAction: 'Rever o protocolo Surviving Sepsis Campaign com ênfase em fluidoterapia (30ml/kg) e noradrenalina.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Ontem',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-medico-drill-02',
        question: 'No choque séptico, o vasopressor de 1ª linha é:',
        options: ['Dobutamina', 'Noradrenalina', 'Dopamina', 'Adrenalina'],
        correctIndex: 1,
        explanation: 'A Noradrenalina é o vasopressor de 1ª linha no choque séptico, conforme o Surviving Sepsis Campaign.',
      },
    ],
  },
  {
    id: 'minsa-medico-gap-03',
    subject: 'Farmacologia',
    topicName: 'Interacções Medicamentosas com Anticoagulantes',
    accuracy: 48,
    totalQuestions: 18,
    correctAnswers: 9,
    errorReason: 'Dificuldade em prever interacções da varfarina com outros fármacos comuns (AINEs, antibióticos).',
    recommendedAction: 'Criar tabela de interacções da varfarina com os 5 grupos de fármacos de maior risco.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minsa-medico-drill-03',
        question: 'A associação de varfarina com AINEs aumenta o risco de:',
        options: ['Hipertensão arterial', 'Hemorragia', 'Trombose venosa', 'Insuficiência renal'],
        correctIndex: 1,
        explanation: 'AINEs + varfarina aumentam significativamente o risco hemorrágico por inibição plaquetária e deslocação da ligação proteica.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 3. MINSA - ENFERMEIRO
// ──────────────────────────────────────────────────────────────

const minsaEnfermeiroChapters: SubCareerChapter[] = [
  {
    id: 'minsa-enf-cap-01', numero: 1,
    titulo: 'Ética de Enfermagem e Cuidados Primários',
    duracao: '25 min',
    conteudo: `
**Ética de Enfermagem em Angola**

**I. PRINCÍPIOS ÉTICOS NA PRÁTICA DE ENFERMAGEM**

- Respeito pela dignidade humana
- Defesa do direito à saúde
- Confidencialidade das informações
- Responsabilidade profissional
- Actualização contínua

**II. CÓDIGO DE ÉTICA DOS ENFERMEIROS**

Deveres fundamentais:
- Prestar cuidados com competência técnica e científica
- Respeitar a autonomia do utente
- Manter o sigilo profissional
- Colaborar com a equipa multiprofissional
- Recusar participar em actos contrários à ética

**III. CUIDADOS DE SAÚDE PRIMÁRIOS (CSP)**

Primeiro nível de contacto do cidadão com o SNS:
- Promoção da saúde e prevenção de doenças
- Tratamento de doenças comuns
- Cuidados materno-infantis
- Vacinação (PAV)
- Educação para a saúde
`.trim()
  },
  {
    id: 'minsa-enf-cap-02', numero: 2,
    titulo: 'Vacinação e Programa Alargado de Vacinação (PAV)',
    duracao: '25 min',
    conteudo: `
**Programa Alargado de Vacinação (PAV) em Angola**

**I. CALENDÁRIO NACIONAL DE VACINAÇÃO**

**Ao nascer:** BCG (intradérmica), VOP0 (oral), VHB (1ª dose)
**2 meses:** VOP1, Pentavalente 1, VPC10 1, Rotavírus 1
**4 meses:** VOP2, Pentavalente 2, VPC10 2, Rotavírus 2
**6 meses:** VOP3, Pentavalente 3, VPC10 3
**9 meses:** Sarampo+Rubéola+Febre Amarela 1
**12 meses:** Sarampo+Rubéola+Febre Amarela 2

**II. CADEIA DE FRIO**

- Refrigeração: +2°C a +8°C
- Monitorização diária da temperatura
- Plano de contingência para falhas eléctricas

**III. TÉCNICAS DE ADMINISTRAÇÃO**

- BCG: intradérmica (0,05 ml), deltóide
- VOP: oral (2 gotas)
- Pentavalente: IM (0,5 ml), coxa
- VPC10: IM (0,5 ml), coxa
- Sarampo/Rubéola/Febre Amarela: SC (0,5 ml), deltóide
`.trim()
  },
  {
    id: 'minsa-enf-cap-03', numero: 3,
    titulo: 'Triagem de Manchester',
    duracao: '20 min',
    conteudo: `
**Sistema de Triagem de Manchester (STM)**

**I. CORES E TEMPOS**

- Vermelho (Emergente): Atendimento imediato. Ex: PCR, choque, convulsão activa
- Laranja (Muito Urgente): Até 10 min. Ex: AVC, dor torácica sugestiva de IAM
- Amarelo (Urgente): Até 60 min. Ex: pneumonia, infecção urinária febril
- Verde (Pouco Urgente): Até 120 min. Ex: febre baixa, diarreia sem desidratação
- Azul (Não Urgente): Até 240 min. Ex: renovação de receitas

**II. PRINCIPAIS DISCIPLINADORES**

- Via aérea comprometida
- Respiração inadequada
- Choque/hipoperfusão
- Dor (escala numérica)
- Hemorragia incontrolável
- Nível de consciência (Escala de Glasgow)
`.trim()
  },
  {
    id: 'minsa-enf-cap-04', numero: 4,
    titulo: 'Cuidados de Enfermagem Materno-Infantil',
    duracao: '30 min',
    conteudo: `
**Cuidados de Enfermagem Materno-Infantil em Angola**

**I. CONSULTA PRÉ-NATAL**

A consulta deve iniciar até 12 semanas. O enfermeiro realiza:
- Anamnese e exame físico
- Altura uterina e BCF
- Rastreio de HIV, sífilis, malária
- Vacinação TT (toxóide tetânico)
- Suplementação com ferro e ácido fólico

**II. PUERPÉRIO E AMAMENTAÇÃO**

- Vigilância de hemorragia (sinais vitais, loquiação)
- Cuidados com episiotomia/cicatriz
- Apoio à amamentação exclusiva até 6 meses
- Planeamento familiar
- Vacinação do recém-nascido

**III. SINAIS DE PERIGO NA CRIANÇA (OMS)**

- Convulsões, vómitos persistentes
- Incapacidade de beber ou mamar
- Letargia ou inconsciência
- Respiração rápida ou dificuldade respiratória
- Febre alta (>39°C), desidratação grave
`.trim()
  },
  {
    id: 'minsa-enf-cap-05', numero: 5,
    titulo: 'Administração Segura de Medicamentos',
    duracao: '25 min',
    conteudo: `
**Administração de Medicamentos na Prática de Enfermagem**

**I. OS 9 CERTOS DA ADMINISTRAÇÃO**

1. Paciente certo
2. Medicamento certo
3. Dose certa
4. Via certa
5. Hora certa
6. Registro certo
7. Acção certa
8. Forma farmacêutica certa
9. Resposta certa

**II. VIAS DE ADMINISTRAÇÃO**

- Oral (VO): mais segura e económica
- Intramuscular (IM): deltóide (0,5-1ml), vasto lateral (1-3ml), glúteo (2-5ml)
- Endovenosa (EV): maior risco, velocidade controlada
- Subcutânea (SC): insulina, heparina

**III. CUIDADOS ESPECÍFICOS**

- Sondagem vesical: técnica estéril
- SNG: verificação da posição
- Curativos: técnica asséptica
- Cateter venoso periférico: troca 72-96h
`.trim()
  },
];

const minsaEnfermeiroQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minsa-enf-q-01',
    pergunta: 'No STM, a cor laranja significa atendimento em:',
    opcoes: [
      { id: 'a', texto: 'Imediatamente' },
      { id: 'b', texto: 'Até 10 minutos' },
      { id: 'c', texto: 'Até 60 minutos' },
      { id: 'd', texto: 'Até 120 minutos' },
    ],
    correta: 'b',
    explicacao: 'A cor laranja (Muito Urgente) no STM tem tempo de atendimento recomendado até 10 minutos.',
  },
  {
    id: 'minsa-enf-q-02',
    pergunta: 'A vacina BCG é administrada por qual via?',
    opcoes: [
      { id: 'a', texto: 'Intramuscular' },
      { id: 'b', texto: 'Subcutânea' },
      { id: 'c', texto: 'Intradérmica' },
      { id: 'd', texto: 'Oral' },
    ],
    correta: 'c',
    explicacao: 'A BCG é administrada por via intradérmica (0,05 ml) na região do deltóide.',
  },
  {
    id: 'minsa-enf-q-03',
    pergunta: 'Qual NÃO é um sinal de perigo na criança segundo a OMS?',
    opcoes: [
      { id: 'a', texto: 'Convulsões' },
      { id: 'b', texto: 'Letargia ou inconsciência' },
      { id: 'c', texto: 'Tosse ligeira sem febre' },
      { id: 'd', texto: 'Incapacidade de beber ou mamar' },
    ],
    correta: 'c',
    explicacao: 'A tosse ligeira sem febre não é considerada sinal de perigo pela OMS.',
  },
  {
    id: 'minsa-enf-q-04',
    pergunta: 'A temperatura ideal de conservação de vacinas na cadeia de frio é:',
    opcoes: [
      { id: 'a', texto: 'Entre -2°C e 0°C' },
      { id: 'b', texto: 'Entre +2°C e +8°C' },
      { id: 'c', texto: 'Entre +8°C e +12°C' },
      { id: 'd', texto: 'Abaixo de -10°C' },
    ],
    correta: 'b',
    explicacao: 'As vacinas devem ser conservadas entre +2°C e +8°C, com monitorização diária da temperatura.',
  },
  {
    id: 'minsa-enf-q-05',
    pergunta: 'A vacina Pentavalente é administrada aos:',
    opcoes: [
      { id: 'a', texto: '2, 4 e 6 meses' },
      { id: 'b', texto: 'Apenas ao nascer' },
      { id: 'c', texto: '9 e 12 meses' },
      { id: 'd', texto: '1, 3 e 5 meses' },
    ],
    correta: 'a',
    explicacao: 'A Pentavalente (DPT+Hib+Hepatite B) é administrada em 3 doses: 2, 4 e 6 meses.',
  },
];

const minsaEnfermeiroGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minsa-enf-gap-01',
    subject: 'Vacinação (PAV)',
    topicName: 'Esquemas Vacinais e Idades de Administração',
    accuracy: 38,
    totalQuestions: 25,
    correctAnswers: 10,
    errorReason: 'Confusão entre idades, doses de reforço e vias de administração das vacinas do calendário nacional.',
    recommendedAction: 'Elaborar calendário vacinal visual com vacinas, doses, idades e vias de administração.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-enf-drill-01',
        question: 'A Pentavalente é administrada em quantas doses no PAV angolano?',
        options: ['2 doses', '3 doses', '4 doses', 'Dose única'],
        correctIndex: 1,
        explanation: 'A Pentavalente é administrada em 3 doses: 2, 4 e 6 meses.',
      },
    ],
  },
  {
    id: 'minsa-enf-gap-02',
    subject: 'Triagem de Manchester',
    topicName: 'Discriminadores de Risco Iminente',
    accuracy: 45,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Dificuldade em identificar correctamente os discriminadores para categoria vermelha (emergente).',
    recommendedAction: 'Praticar com casos clínicos de triagem e estudar os discriminadores de via aérea e respiração.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-enf-drill-02',
        question: 'Qual doente recebe pulseira vermelha (Emergente)?',
        options: [
          'Doente com febre 38,5°C há 3 dias',
          'Doente com paragem cardiorrespiratória',
          'Doente com fractura do braço',
          'Doente com cefaleia ligeira',
        ],
        correctIndex: 1,
        explanation: 'A PCR é emergência absoluta (vermelho) com atendimento imediato.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 4. MINSA - FARMACÊUTICO
// ──────────────────────────────────────────────────────────────

const minsaFarmaceuticoChapters: SubCareerChapter[] = [
  {
    id: 'minsa-farm-cap-01', numero: 1,
    titulo: 'Farmacologia Geral e Farmacoterapia',
    duracao: '30 min',
    conteudo: `
**Farmacologia Geral Aplicada à Farmácia**

**I. CONCEITOS FUNDAMENTAIS**

- Fármaco: substância química com efeito terapêutico
- Medicamento: produto farmacêutico contendo um ou mais fármacos
- Forma farmacêutica: comprimido, cápsula, injectável, pomada

**II. FARMACOCINÉTICA**

- Absorção: biodisponibilidade, efeito de primeira passagem
- Distribuição: Vd, ligação proteica, barreiras hematoencefálica/placentária
- Metabolismo: hepático (CYP450), Fase I (oxidação), Fase II (conjugação)
- Eliminação: renal (principal), biliar, pulmonar

**III. FARMACODINÂMICA**

- Agonistas e antagonistas
- Receptores: ionotrópicos, metabotrópicos, intracelulares
- Curva dose-resposta, índice terapêutico
`.trim()
  },
  {
    id: 'minsa-farm-cap-02', numero: 2,
    titulo: 'Gestão de Stocks de Medicamentos Essenciais',
    duracao: '25 min',
    conteudo: `
**Gestão de Medicamentos Essenciais em Angola**

**I. LISTA NACIONAL DE MEDICAMENTOS ESSENCIAIS (LNME)**

Actualizada periodicamente pelo MINSA contendo medicamentos essenciais para a população angolana.

**II. PRINCÍPIOS DE GESTÃO DE STOCKS**

- Stock mínimo: quantidade mínima para garantir abastecimento
- Ponto de encomenda: PE = (CMD × Prazo reposição) + Stock segurança
- Stock de segurança: quantidade extra para imprevistos

**III. MÉTODOS**

- FIFO (First In, First Out)
- FEFO (First Expiry, First Out): prioritário
- Curva ABC: classificação por valor de consumo

**IV. ARMAZENAMENTO**

- Temperatura 15-25°C ou 2-8°C (frigorífico)
- Humidade controlada, protecção da luz
- Psicotrópicos e estupefacientes em cofre
`.trim()
  },
  {
    id: 'minsa-farm-cap-03', numero: 3,
    titulo: 'Legislação Farmacêutica Angolana',
    duracao: '25 min',
    conteudo: `
**Legislação Farmacêutica Angolana**

**I. LEI DO MEDICAMENTO (LEI N.º 18/19)**

Regula a investigação, produção, importação, distribuição, prescrição, dispensa e utilização de medicamentos.

**II. CATEGORIAS DE MEDICAMENTOS**

- Sujeitos a receita médica (SRM)
- Não sujeitos a receita médica (NSRM)
- Estupefacientes e psicotrópicos (controlo especial)

**III. REGIME DAS FARMÁCIAS**

- Propriedade exclusiva de farmacêuticos
- Direcção técnica obrigatória
- Obrigatoriedade de existência de LNME
- Livro de reclamações

**IV. PRESCRIÇÃO E DISPENSA**

- Receita médica obrigatória para SRM
- Dispensa por farmacêutico ou técnico
- Substituição por genérico permitida
- Registo de psicotrópicos
`.trim()
  },
  {
    id: 'minsa-farm-cap-04', numero: 4,
    titulo: 'Farmácia Clínica e Atenção Farmacêutica',
    duracao: '25 min',
    conteudo: `
**Farmácia Clínica e Atenção Farmacêutica**

**I. CONCEITO DE ATENÇÃO FARMACÊUTICA**

Modelo de prática profissional com participação activa do farmacêutico na promoção da saúde e uso seguro de medicamentos.

**II. INTERVENÇÕES DO FARMACÊUTICO CLÍNICO**

- Revisão da medicação
- Identificação de PRM (Problemas Relacionados com Medicamentos)
- Acompanhamento farmacoterapêutico
- Educação do doente

**III. TIPOS DE PRM**

1. Indicação: necessidade ou ausência de fármaco
2. Eficácia: dose/duração inadequadas
3. Segurança: reacção adversa, interacção
4. Cumprimento: não adesão à terapêutica

**IV. INTERACÇÕES FREQUENTES**

- Varfarina + AINEs → hemorragia
- IECA + diuréticos K+ → hipercaliemia
- Quinolonas + antiácidos → redução absorção
- Sinvastatina + itraconazol → rabdomiólise
`.trim()
  },
  {
    id: 'minsa-farm-cap-05', numero: 5,
    titulo: 'Farmacovigilância e Segurança de Medicamentos',
    duracao: '20 min',
    conteudo: `
**Farmacovigilância em Angola**

**I. CONCEITOS FUNDAMENTAIS**

- Farmacovigilância: detecção, avaliação e prevenção de RAM
- RAM (Reacção Adversa a Medicamento): resposta nociva não intencional

**II. TIPOS DE RAM**

- Tipo A (Augmented): previsíveis, dose-dependentes
- Tipo B (Bizarre): imprevisíveis, idiossincráticas
- Tipo C (Chronic): uso prolongado
- Tipo D (Delayed): carcinogénicas, teratogénicas

**III. NOTIFICAÇÃO OBRIGATÓRIA**

Suspeita de RAM grave, RAM inesperada, RAM em populações especiais (crianças, idosos, grávidas), falha terapêutica.
`.trim()
  },
];

const minsaFarmaceuticoQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minsa-farm-q-01',
    pergunta: 'O efeito de primeira passagem ocorre principalmente em qual órgão?',
    opcoes: [
      { id: 'a', texto: 'Rins' },
      { id: 'b', texto: 'Pulmões' },
      { id: 'c', texto: 'Fígado' },
      { id: 'd', texto: 'Intestino' },
    ],
    correta: 'c',
    explicacao: 'O efeito de primeira passagem é a metabolização hepática antes de atingir a circulação sistémica.',
  },
  {
    id: 'minsa-farm-q-02',
    pergunta: 'Em gestão de stocks, FEFO significa:',
    opcoes: [
      { id: 'a', texto: 'First Enter, First Operate' },
      { id: 'b', texto: 'First Expiry, First Out' },
      { id: 'c', texto: 'Fast Entry, Fast Output' },
      { id: 'd', texto: 'Final Expiry, Final Output' },
    ],
    correta: 'b',
    explicacao: 'FEFO = First Expiry, First Out: o medicamento com prazo mais próximo expira sai primeiro.',
  },
  {
    id: 'minsa-farm-q-03',
    pergunta: 'A Lei do Medicamento (Lei n.º 18/19) regula:',
    opcoes: [
      { id: 'a', texto: 'Apenas a importação de medicamentos' },
      { id: 'b', texto: 'Todo o ciclo do medicamento' },
      { id: 'c', texto: 'Exclusivamente a prescrição médica' },
      { id: 'd', texto: 'Apenas a dispensa em farmácias' },
    ],
    correta: 'b',
    explicacao: 'A Lei n.º 18/19 regula todo o ciclo: investigação, produção, importação, distribuição, prescrição, dispensa e utilização.',
  },
  {
    id: 'minsa-farm-q-04',
    pergunta: 'As RAM do Tipo A caracterizam-se por:',
    opcoes: [
      { id: 'a', texto: 'Serem imprevisíveis e idiossincráticas' },
      { id: 'b', texto: 'Serem previsíveis e dose-dependentes' },
      { id: 'c', texto: 'Ocorrerem apenas após uso prolongado' },
      { id: 'd', texto: 'Serem sempre carcinogénicas' },
    ],
    correta: 'b',
    explicacao: 'As RAM Tipo A (Augmented) são previsíveis e dose-dependentes.',
  },
  {
    id: 'minsa-farm-q-05',
    pergunta: 'Num PRM de segurança, o farmacêutico deve:',
    opcoes: [
      { id: 'a', texto: 'Aumentar a dose do medicamento' },
      { id: 'b', texto: 'Suspender ou ajustar por suspeita de RAM' },
      { id: 'c', texto: 'Ignorar se o doente não se queixar' },
      { id: 'd', texto: 'Apenas registar na ficha' },
    ],
    correta: 'b',
    explicacao: 'Nos PRM de segurança, o farmacêutico intervém suspendendo ou ajustando o medicamento por suspeita de reacção adversa.',
  },
];

const minsaFarmaceuticoGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minsa-farm-gap-01',
    subject: 'Farmacocinética',
    topicName: 'Metabolismo Hepático e CYP450',
    accuracy: 32,
    totalQuestions: 22,
    correctAnswers: 7,
    errorReason: 'Dificuldade em identificar indutores e inibidores do CYP450 para prever interacções medicamentosas.',
    recommendedAction: 'Criar tabela de substratos, indutores e inibidores do CYP3A4, CYP2D6 e CYP2C9.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-farm-drill-01',
        question: 'Qual fármaco é potente inibidor do CYP3A4?',
        options: ['Rifampicina', 'Cetoconazol', 'Carbamazepina', 'Fenobarbital'],
        correctIndex: 1,
        explanation: 'O Cetoconazol é potente inibidor do CYP3A4, aumentando concentrações de substratos como estatinas.',
      },
    ],
  },
  {
    id: 'minsa-farm-gap-02',
    subject: 'Gestão de Medicamentos',
    topicName: 'Cálculo de Ponto de Encomenda',
    accuracy: 40,
    totalQuestions: 15,
    correctAnswers: 6,
    errorReason: 'Erros no cálculo do ponto de encomenda e confusão entre stock mínimo e stock de segurança.',
    recommendedAction: 'Praticar exercícios de gestão de stocks com cenários reais.',
    riskLevel: 'critical',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-farm-drill-02',
        question: 'Consumo mensal 300 un., prazo de reposição 15 dias, stock segurança 50 un. Qual o ponto de encomenda?',
        options: ['150 un.', '200 un.', '250 un.', '350 un.'],
        correctIndex: 1,
        explanation: 'PE = (300/30 × 15) + 50 = 150 + 50 = 200 unidades.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 5. MINSA - LABORATORISTA CLÍNICO
// ──────────────────────────────────────────────────────────────

const minsaLaboratoristaChapters: SubCareerChapter[] = [
  {
    id: 'minsa-lab-cap-01', numero: 1,
    titulo: 'Biossegurança em Laboratório Clínico',
    duracao: '25 min',
    conteudo: `
**Biossegurança no Laboratório Clínico**

**I. NÍVEIS DE BIOSSEGURANÇA**

- NB-1: baixo risco (Bacillus subtilis)
- NB-2: risco moderado (Staphylococcus, Salmonella)
- NB-3: risco elevado (TB, HIV)
- NB-4: alto risco (Ébola)

**II. EPI OBRIGATÓRIOS**

Bata, luvas, máscara (cirúrgica/N95), óculos, touca, calçado fechado.

**III. CONDUTA EM ACIDENTES**

- Picada: lavar com água e sabão, deixar sangrar, desinfectar álcool 70%, notificar, iniciar profilaxia
- Derrame: isolar, cobrir com absorvente, hipoclorito 0,5%, 15 min, recolher
`.trim()
  },
  {
    id: 'minsa-lab-cap-02', numero: 2,
    titulo: 'Hematologia Laboratorial',
    duracao: '30 min',
    conteudo: `
**Hematologia Laboratorial**

**I. HEMOGRAMA**

Série Vermelha: Eritrócitos (4,5-5,5 M/mm³), Hb (13,5-17,5 g/dL), Ht (40-52%), VCM (80-100 fL)
Série Branca: Leucócitos (4.000-10.000/mm³), Neutrófilos (50-70%), Linfócitos (20-40%)
Plaquetas: 150.000-450.000/mm³

**II. ANEMIAS - CLASSIFICAÇÃO**

- Microcítica/hipocrómica (VCM<80, HCM<26): ferropénica, talassemia
- Macrocítica (VCM>100): défice B12/folato
- Normocítica: doença crónica, hemólise, perda aguda

**III. COAGULAÇÃO**

TP/INR: 11-13,5s / INR 0,8-1,2
TTPA: 30-40s
Fibrinogénio: 200-400 mg/dL
`.trim()
  },
  {
    id: 'minsa-lab-cap-03', numero: 3,
    titulo: 'Parasitologia Clínica',
    duracao: '30 min',
    conteudo: `
**Parasitologia Clínica em Angola**

**I. MALÁRIA**

- Agente: P. falciparum (>90%)
- Diagnóstico: Gota espessa + Giemsa (padrão ouro), TDR
- Quantificação: + a ++++

**II. PARASITAS INTESTINAIS**

- Giardia lamblia: trofozoítos e quistos
- Entamoeba histolytica: quistos 4 núcleos
- Ascaris lumbricoides: ovos mamilonados
- Ancylostoma duodenale: ovos casca fina
- Schistosoma haematobium: ovos na urina

**III. FILARIOSE LINFÁTICA**

- Wuchereria bancrofti
- Colheita nocturna (22h-2h)
- Coloração Giemsa
`.trim()
  },
  {
    id: 'minsa-lab-cap-04', numero: 4,
    titulo: 'Colheita e Conservação de Amostras',
    duracao: '20 min',
    conteudo: `
**Colheita e Conservação de Amostras Biológicas**

**I. TUBOS DE COLHEITA (VACUUM)**

- Azul: citrato (coagulação)
- Vermelho: sem anticoagulante (bioquímica, serologia)
- Verde: heparina (bioquímica, gasometria)
- Roxo: EDTA (hemograma)
- Cinzento: fluoreto (glicemia)

**II. CONSERVAÇÃO**

- Sangue total: 2-8°C, até 24h
- Soro/plasma: -20°C
- Urina: 2-8°C, até 2h
- Fezes: TA, até 1h

**III. CRITÉRIOS DE REJEIÇÃO**

Amostra hemolisada, mal identificada, volume insuficiente, tubo errado, prazo excedido
`.trim()
  },
  {
    id: 'minsa-lab-cap-05', numero: 5,
    titulo: 'Bioquímica Clínica e Imunologia',
    duracao: '25 min',
    conteudo: `
**Bioquímica Clínica Aplicada**

**I. PERFIL HEPÁTICO**

ALT (TGP) <41, AST (TGO) <38, GGT <55, BT <1,2 mg/dL

**II. PERFIL RENAL**

Ureia 10-50, Creatinina 0,7-1,3 mg/dL

**III. PERFIL LIPÍDICO**

CT <200, LDL <100, HDL >40 (H) / >50 (M), TG <150 mg/dL

**IV. IMUNOLOGIA**

- HIV: algoritmo 3 testes (T1, T2, T3)
- Sífilis: VDRL (rastreio), FTA-Abs (confirmatório)
- Hepatite B: HBsAg, Anti-HBs, Anti-HBc

**V. GASOMETRIA**

pH 7,35-7,45 | pCO2 35-45 | pO2 80-100 | HCO3- 22-26 | SatO2 95-100%
`.trim()
  },
];

const minsaLaboratoristaQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minsa-lab-q-01',
    pergunta: 'O tubo de colheita para hemograma é de tampa:',
    opcoes: [
      { id: 'a', texto: 'Azul (citrato)' },
      { id: 'b', texto: 'Roxa (EDTA)' },
      { id: 'c', texto: 'Verde (heparina)' },
      { id: 'd', texto: 'Cinzento (fluoreto)' },
    ],
    correta: 'b',
    explicacao: 'O tubo de tampa roxa com EDTA é o indicado para hemograma, preservando a morfologia celular.',
  },
  {
    id: 'minsa-lab-q-02',
    pergunta: 'Na gota espessa para malária, a coloração de eleição é:',
    opcoes: [
      { id: 'a', texto: 'Gram' },
      { id: 'b', texto: 'Ziehl-Neelsen' },
      { id: 'c', texto: 'Giemsa' },
      { id: 'd', texto: 'Azul de metileno' },
    ],
    correta: 'c',
    explicacao: 'A coloração de Giemsa (pH 7,2) é a técnica padrão para Plasmodium na gota espessa.',
  },
  {
    id: 'minsa-lab-q-03',
    pergunta: 'Anemia com VCM <80 fL e HCM <26 pg é classificada como:',
    opcoes: [
      { id: 'a', texto: 'Macrocítica' },
      { id: 'b', texto: 'Microcítica e hipocrómica' },
      { id: 'c', texto: 'Normocítica e normocrómica' },
      { id: 'd', texto: 'Megaloblástica' },
    ],
    correta: 'b',
    explicacao: 'VCM baixo (<80) indica microcitose, HCM baixo (<26) indica hipocromia.',
  },
  {
    id: 'minsa-lab-q-04',
    pergunta: 'Em caso de picada com agulha contaminada, a primeira medida é:',
    opcoes: [
      { id: 'a', texto: 'Aplicar álcool imediatamente' },
      { id: 'b', texto: 'Lavar com água e sabão, deixar sangrar' },
      { id: 'c', texto: 'Colocar gelo no local' },
      { id: 'd', texto: 'Tomar antibiótico oral' },
    ],
    correta: 'b',
    explicacao: 'Deve lavar abundantemente com água e sabão e deixar sangrar livremente, nunca sugar.',
  },
  {
    id: 'minsa-lab-q-05',
    pergunta: 'O valor normal de leucócitos totais é:',
    opcoes: [
      { id: 'a', texto: '1.000-3.000/mm³' },
      { id: 'b', texto: '4.000-10.000/mm³' },
      { id: 'c', texto: '10.000-20.000/mm³' },
      { id: 'd', texto: '20.000-50.000/mm³' },
    ],
    correta: 'b',
    explicacao: 'Leucócitos totais: 4.000-10.000/mm³. Abaixo = leucopenia, acima = leucocitose.',
  },
];

const minsaLaboratoristaGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minsa-lab-gap-01',
    subject: 'Hematologia',
    topicName: 'Interpretação do Hemograma nas Anemias',
    accuracy: 35,
    totalQuestions: 20,
    correctAnswers: 7,
    errorReason: 'Dificuldade em classificar anemias pelos índices hematimétricos e associar ao diagnóstico diferencial.',
    recommendedAction: 'Praticar interpretação de 20 hemogramas com diferentes tipos de anemia.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-lab-drill-01',
        question: 'VCM 105 fL, Hb 9,0 g/dL, neutrófilos hipersegmentados indica défice de:',
        options: ['Ferro', 'Vitamina B12/ácido fólico', 'Vitamina C', 'Zinco'],
        correctIndex: 1,
        explanation: 'VCM elevado com neutrófilos hipersegmentados é característico de anemia megaloblástica.',
      },
    ],
  },
  {
    id: 'minsa-lab-gap-02',
    subject: 'Biossegurança',
    topicName: 'Gestão de Resíduos Laboratoriais',
    accuracy: 50,
    totalQuestions: 16,
    correctAnswers: 8,
    errorReason: 'Confusão na segregação de resíduos biológicos vs perfurocortantes vs químicos.',
    recommendedAction: 'Rever o Plano de Gestão de Resíduos do MINSA, classificação A, B, C, D, E.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 6 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minsa-lab-drill-02',
        question: 'Agulhas e lâminas usadas devem ser descartadas em:',
        options: [
          'Saco branco leitoso',
          'Contentor rígido de paredes resistentes',
          'Saco preto comum',
          'Recipiente com água sanitária',
        ],
        correctIndex: 1,
        explanation: 'Perfurocortantes em contentores rígidos, impermeáveis e identificados.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 6. MINSA - TÉCNICO DE ADMINISTRAÇÃO CLÍNICA
// ──────────────────────────────────────────────────────────────

const minsaAdminChapters: SubCareerChapter[] = [
  {
    id: 'minsa-admin-cap-01', numero: 1,
    titulo: 'Legislação do SNS e Organização Hospitalar',
    duracao: '25 min',
    conteudo: `
**Legislação do Sistema Nacional de Saúde Angolano**

**I. LEI DE BASES DA SAÚDE (LEI N.º 21/92)**

- Universalidade, equidade, solidariedade
- Participação comunitária
- Regionalização dos serviços

**II. ESTRUTURA DO MINSA**

- Central: Ministério - políticas e estratégias
- Provincial: Direcções Provinciais - coordenação
- Municipal: Direcções Municipais - gestão local

**III. TIPOS DE UNIDADES SANITÁRIAS**

- Hospital Central (terciário): referência nacional
- Hospital Provincial (secundário): referência provincial
- Hospital Municipal (primário): cuidados básicos
- Centro de Saúde: cuidados primários
- Posto Médico: atendimento rural
`.trim()
  },
  {
    id: 'minsa-admin-cap-02', numero: 2,
    titulo: 'Atendimento ao Público e Receção Hospitalar',
    duracao: '20 min',
    conteudo: `
**Atendimento ao Público em Unidades de Saúde**

**I. PRINCÍPIOS DO ATENDIMENTO HUMANIZADO**

- Respeito pela dignidade do utente
- Comunicação clara e empática
- Privacidade e confidencialidade
- Acolhimento com classificação de risco

**II. RECEPÇÃO HOSPITALAR**

Registo do utente, abertura do processo clínico, marcação de consultas, encaminhamento, informação sobre direitos e deveres.

**III. TRIAGEM ADMINISTRATIVA**

Verificação de documentação (BI, cartão de utente), registo demográfico, identificação do tipo de atendimento, consentimento informado, atribuição de número de processo.

**IV. COMUNICAÇÃO EM SAÚDE**

Escuta activa, linguagem acessível, gestão de conflitos, confidencialidade.
`.trim()
  },
  {
    id: 'minsa-admin-cap-03', numero: 3,
    titulo: 'Arquivo e Gestão de Prontuários Médicos',
    duracao: '25 min',
    conteudo: `
**Gestão de Prontuários Médicos**

**I. CONCEITO**

Documento legal que regista os cuidados de saúde prestados ao utente. Confidencial e de propriedade da instituição.

**II. ESTRUTURA**

Folha de rosto, anamnese, evolução clínica, prescrições, exames, folha de enfermagem, consentimento, alta/óbito.

**III. SISTEMAS DE ARQUIVO**

- Numérico (por número sequencial)
- Alfabético (menos eficiente)
- Numérico-cronológico

**IV. CONSERVAÇÃO E ACESSO**

- Activo: doentes em seguimento
- Passivo: >5 anos sem consulta/óbito
- Prazo: mínimo 20 anos após último registo
- Acesso restrito a profissionais autorizados
`.trim()
  },
  {
    id: 'minsa-admin-cap-04', numero: 4,
    titulo: 'Gestão Administrativa e Recursos em Saúde',
    duracao: '25 min',
    conteudo: `
**Gestão Administrativa Hospitalar**

**I. CICLO DE GESTÃO**

- Planeamento (objectivos e metas)
- Organização (recursos e processos)
- Direcção (liderança)
- Controlo (monitorização e avaliação)

**II. GESTÃO DE RH**

Dimensionamento, escalas, avaliação, formação contínua, segurança no trabalho.

**III. GESTÃO DE APROVISIONAMENTO**

Aquisição de medicamentos e material clínico, gestão de stocks (ABC), recepção, controlo de validades.

**IV. DOCUMENTAÇÃO**

Guias de internamento, requisições, ordens de serviço, relatórios, estatísticas.
`.trim()
  },
  {
    id: 'minsa-admin-cap-05', numero: 5,
    titulo: 'Ética na Administração Clínica',
    duracao: '20 min',
    conteudo: `
**Ética na Administração Clínica**

**I. PRINCÍPIOS ÉTICOS**

- Confidencialidade: sigilo sobre dados dos utentes
- Imparcialidade: tratamento igual sem discriminação
- Responsabilidade: responder por actos administrativos

**II. DIREITOS DOS UTENTES**

Informação, confidencialidade, consentimento, acesso ao processo, reclamação.

**III. DEVERES DO TÉCNICO**

Cortesia, sigilo profissional, actualização, colaboração multidisciplinar, cumprimento de normas.

**IV. ÉTICA NA GESTÃO DE RECURSOS**

Uso racional de recursos públicos, prestação de contas, transparência.
`.trim()
  },
];

const minsaAdminQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minsa-admin-q-01',
    pergunta: 'Prazo mínimo de conservação de prontuário médico após último registo:',
    opcoes: [
      { id: 'a', texto: '5 anos' },
      { id: 'b', texto: '10 anos' },
      { id: 'c', texto: '20 anos' },
      { id: 'd', texto: '50 anos' },
    ],
    correta: 'c',
    explicacao: 'O prontuário deve ser conservado por mínimo 20 anos após o último registo.',
  },
  {
    id: 'minsa-admin-q-02',
    pergunta: 'O princípio do SNS que garante acesso a todos os cidadãos é:',
    opcoes: [
      { id: 'a', texto: 'Equidade' },
      { id: 'b', texto: 'Universalidade' },
      { id: 'c', texto: 'Regionalização' },
      { id: 'd', texto: 'Participação comunitária' },
    ],
    correta: 'b',
    explicacao: 'Universalidade garante acesso de todos os cidadãos aos cuidados de saúde.',
  },
  {
    id: 'minsa-admin-q-03',
    pergunta: 'No sistema de arquivo numérico, os prontuários organizam-se por:',
    opcoes: [
      { id: 'a', texto: 'Ordem alfabética' },
      { id: 'b', texto: 'Número de processo sequencial' },
      { id: 'c', texto: 'Data da última consulta' },
      { id: 'd', texto: 'Especialidade médica' },
    ],
    correta: 'b',
    explicacao: 'Arquivo numérico organiza por número sequencial atribuído na admissão.',
  },
  {
    id: 'minsa-admin-q-04',
    pergunta: 'Qual NÃO é dever do técnico administrativo em saúde?',
    opcoes: [
      { id: 'a', texto: 'Atender com cortesia' },
      { id: 'b', texto: 'Manter sigilo profissional' },
      { id: 'c', texto: 'Prescrever medicação' },
      { id: 'd', texto: 'Cumprir normas da instituição' },
    ],
    correta: 'c',
    explicacao: 'Prescrição de medicação é acto exclusivo do médico.',
  },
  {
    id: 'minsa-admin-q-05',
    pergunta: 'O método ABC de gestão de stocks classifica itens por:',
    opcoes: [
      { id: 'a', texto: 'Ordem alfabética' },
      { id: 'b', texto: 'Valor de consumo ou criticidade' },
      { id: 'c', texto: 'Data de validade' },
      { id: 'd', texto: 'Dimensão física' },
    ],
    correta: 'b',
    explicacao: 'ABC classifica por valor de consumo: A (alto), B (médio), C (baixo).',
  },
];

const minsaAdminGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minsa-admin-gap-01',
    subject: 'Legislação do SNS',
    topicName: 'Níveis de Organização do MINSA',
    accuracy: 42,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Confusão entre competências dos níveis central, provincial e municipal.',
    recommendedAction: 'Elaborar organograma do MINSA com atribuições de cada nível.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-admin-drill-01',
        question: 'O nível responsável por políticas nacionais de saúde é:',
        options: ['Direcção Provincial', 'MINSA', 'Direcção Municipal', 'Hospital Central'],
        correctIndex: 1,
        explanation: 'O MINSA é o órgão central responsável pelas políticas nacionais de saúde.',
      },
    ],
  },
  {
    id: 'minsa-admin-gap-02',
    subject: 'Confidencialidade',
    topicName: 'Acesso a Dados Clínicos',
    accuracy: 55,
    totalQuestions: 14,
    correctAnswers: 8,
    errorReason: 'Dúvidas sobre quem pode aceder ao prontuário e em que circunstâncias.',
    recommendedAction: 'Estudar Lei de Protecção de Dados e normas de confidencialidade hospitalar.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 7 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minsa-admin-drill-02',
        question: 'O acesso ao prontuário é permitido a:',
        options: [
          'Qualquer funcionário do hospital',
          'Apenas médico assistente',
          'Todos os profissionais envolvidos no cuidado do utente',
          'Familiares sem restrições',
        ],
        correctIndex: 2,
        explanation: 'O acesso é permitido apenas aos profissionais directamente envolvidos nos cuidados do utente.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// EXPORTAÇÃO DOS DADOS MINSA
// ──────────────────────────────────────────────────────────────

export const minsaSubCareers: Record<string, SubCareerData> = {
  'medico': {
    chapters: minsaMedicoGeralChapters,
    quizzes: minsaMedicoGeralQuizzes,
    knowledgeGaps: minsaMedicoGeralGaps,
  },
  'enfermeiro': {
    chapters: minsaEnfermeiroChapters,
    quizzes: minsaEnfermeiroQuizzes,
    knowledgeGaps: minsaEnfermeiroGaps,
  },
  'farmaceutico': {
    chapters: minsaFarmaceuticoChapters,
    quizzes: minsaFarmaceuticoQuizzes,
    knowledgeGaps: minsaFarmaceuticoGaps,
  },
  'laboratorista': {
    chapters: minsaLaboratoristaChapters,
    quizzes: minsaLaboratoristaQuizzes,
    knowledgeGaps: minsaLaboratoristaGaps,
  },
  'admin-saude': {
    chapters: minsaAdminChapters,
    quizzes: minsaAdminQuizzes,
    knowledgeGaps: minsaAdminGaps,
  },
};

// ──────────────────────────────────────────────────────────────
// 7. MED - ENSINO PRIMÁRIO (1ª à 6ª Classe)
// ──────────────────────────────────────────────────────────────

const medPrimarioChapters: SubCareerChapter[] = [
  {
    id: 'med-primario-cap-01', numero: 1,
    titulo: 'Pedagogia Infantil e Desenvolvimento da Criança',
    duracao: '30 min',
    conteudo: `
**Pedagogia Infantil em Angola**

**I. DESENVOLVIMENTO INFANTIL (6-12 ANOS)**

Segundo Piaget, a criança no ensino primário encontra-se no estádio das operações concretas (6-12 anos), caracterizado por:
- Pensamento lógico aplicado a situações concretas
- Compreensão de conservação, classificação e seriação
- Desenvolvimento da capacidade de descentração
- Progressão da linguagem e vocabulário

**II. TEORIAS DE APRENDIZAGEM NA INFÂNCIA**

**Vygotsky - Socio-Construtivismo:**
- Zona de Desenvolvimento Proximal (ZDP): distância entre o que a criança faz sozinha e o que faz com ajuda
- Andaime (scaffolding): suporte temporário do professor
- Importância da interacção social e da linguagem

**Ausubel - Aprendizagem Significativa:**
- O novo conhecimento ancora-se em conceitos já existentes
- Importância dos organizadores prévios
- Aprendizagem por recepção verbal significativa

**III. METODOLOGIAS DE ALFABETIZAÇÃO**

- Método sintético: da letra à palavra (fonético, silábico)
- Método analítico: da palavra/frase à letra (global)
- Método misto: combinação de ambos
- Alfabetização em contexto multilingue (português + línguas nacionais)
`.trim()
  },
  {
    id: 'med-primario-cap-02', numero: 2,
    titulo: 'Metodologias de Alfabetização',
    duracao: '25 min',
    conteudo: `
**Metodologias de Alfabetização**

**I. CONCEITOS FUNDAMENTAIS**

Alfabetização é o processo de aprendizagem da leitura e da escrita. Letramento é o uso social da leitura e escrita.

**II. FASES DA ALFABETIZAÇÃO (Emília Ferreiro)**

1. Pré-silábica: a criança não relaciona escrita com sons
2. Silábica: cada letra representa uma sílaba
3. Silábico-alfabética: mistura sílabas com letras
4. Alfabética: domina a relação fonema-grafema

**III. MÉTODOS DE ALFABETIZAÇÃO EM ANGOLA**

- Método fonético: som das letras → formação de sílabas e palavras
- Cartilha de alfabetização: material didáctico sequencial
- Leitura de palavras e frases simples
- Produção de textos espontâneos
- Consciência fonológica: rimas, aliterações, segmentação

**IV. RECURSOS DIDÁCTICOS PARA ALFABETIZAÇÃO**

- Cartazes e cartões de letras
- Jogos de palavras
- Livros de histórias infantis
- Músicas e rimas
- Material manipulável (letras móveis)
`.trim()
  },
  {
    id: 'med-primario-cap-03', numero: 3,
    titulo: 'Didática Geral e Planificação de Aulas no Primário',
    duracao: '25 min',
    conteudo: `
**Didática no Ensino Primário**

**I. PLANIFICAÇÃO DE AULAS**

**Planificação anual:** distribuição dos conteúdos por trimestre
**Planificação trimestral:** temas, objectivos e avaliações
**Plano de aula:** tema, objectivos, conteúdos, metodologia, recursos, avaliação

**II. OBJECTIVOS PEDAGÓGICOS (Taxonomia de Bloom)**

- Conhecimento: recordar factos
- Compreensão: interpretar significados
- Aplicação: usar conhecimentos em situações novas
- Análise: comparar, relacionar
- Síntese: criar, combinar
- Avaliação: julgar, criticar

**III. METODOLOGIAS ACTIVAS PARA O PRIMÁRIO**

- Aprendizagem baseada em jogos
- Trabalho de grupo cooperativo
- Aulas expositivas dialogadas
- Estudo do meio (passeios de estudo)
- Actividades lúdicas e expressão plástica

**IV. RECURSOS DIDÁCTICOS**

Quadro, manuais, material multimédia, jogos didácticos, laboratórios, material de desgaste.
`.trim()
  },
  {
    id: 'med-primario-cap-04', numero: 4,
    titulo: 'Sistema de Avaliação no Ensino Primário',
    duracao: '20 min',
    conteudo: `
**Avaliação no Ensino Primário Angolano**

**I. TIPOS DE AVALIAÇÃO**

- Diagnóstica: avalia conhecimentos prévios (início do ano)
- Formativa: acompanhamento contínuo da aprendizagem
- Sumativa: balanço no final de período/unidade

**II. INSTRUMENTOS DE AVALIAÇÃO**

- Observação directa do aluno
- Fichas de trabalho
- Testes escritos (adequados à idade)
- Trabalhos individuais e de grupo
- Portefólio do aluno
- Autoavaliação

**III. ESCALA DE CLASSIFICAÇÃO (ENSINO PRIMÁRIO)**

- Muito Bom (MB): 8-10 valores
- Bom (B): 6-7 valores
- Suficiente (S): 5 valores
- Insuficiente (I): <5 valores

**IV. TRANSIÇÃO DE ANO**

A transição de classe no ensino primário baseia-se na avaliação contínua e na aquisição das competências previstas no programa, com especial atenção à leitura, escrita e cálculo.
`.trim()
  },
  {
    id: 'med-primario-cap-05', numero: 5,
    titulo: 'Currículo do Ensino Primário em Angola',
    duracao: '25 min',
    conteudo: `
**Currículo do Ensino Primário Angolano**

**I. DISCIPLINAS DO ENSINO PRIMÁRIO (1ª À 6ª CLASSE)**

- Língua Portuguesa
- Matemática
- Estudo do Meio (1ª-4ª) / Ciências da Natureza (5ª-6ª)
- Educação Física
- Educação Artística
- Educação Moral e Cívica

**II. CARGA HORÁRIA SEMANAL REFERENCIAL**

- 1ª-2ª Classe: 20-22 horas
- 3ª-4ª Classe: 24-26 horas
- 5ª-6ª Classe: 26-28 horas

**III. COMPETÊNCIAS FUNDAMENTAIS**

**Língua Portuguesa:** ler e interpretar textos simples, escrever frases e pequenos textos, comunicar oralmente.

**Matemática:** contar, operar números naturais, resolver problemas simples, noções de geometria, medidas.

**Estudo do Meio:** conhecer o meio local, noções de saúde e higiene, educação ambiental.
`.trim()
  },
];

const medPrimarioQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-primario-q-01',
    pergunta: 'Segundo Piaget, a criança de 6-12 anos encontra-se no estádio:',
    opcoes: [
      { id: 'a', texto: 'Sensório-motor' },
      { id: 'b', texto: 'Operações concretas' },
      { id: 'c', texto: 'Operações formais' },
      { id: 'd', texto: 'Pré-operatório' },
    ],
    correta: 'b',
    explicacao: 'O estádio das operações concretas (6-12 anos) caracteriza-se pelo pensamento lógico aplicado a situações concretas.',
  },
  {
    id: 'med-primario-q-02',
    pergunta: 'Na fase silábica da alfabetização (Ferreiro), a criança:',
    opcoes: [
      { id: 'a', texto: 'Não relaciona escrita com sons' },
      { id: 'b', texto: 'Cada letra representa uma sílaba' },
      { id: 'c', texto: 'Domina a relação fonema-grafema' },
      { id: 'd', texto: 'Escreve textos completos' },
    ],
    correta: 'b',
    explicacao: 'Na fase silábica, a criança atribui uma letra para cada sílaba da palavra.',
  },
  {
    id: 'med-primario-q-03',
    pergunta: 'O tipo de avaliação que acompanha continuamente a aprendizagem é:',
    opcoes: [
      { id: 'a', texto: 'Diagnóstica' },
      { id: 'b', texto: 'Formativa' },
      { id: 'c', texto: 'Sumativa' },
      { id: 'd', texto: 'Classificatória' },
    ],
    correta: 'b',
    explicacao: 'A avaliação formativa é contínua e visa orientar o processo de ensino-aprendizagem.',
  },
  {
    id: 'med-primario-q-04',
    pergunta: 'O conceito de Zona de Desenvolvimento Proximal (ZDP) foi desenvolvido por:',
    opcoes: [
      { id: 'a', texto: 'Piaget' },
      { id: 'b', texto: 'Vygotsky' },
      { id: 'c', texto: 'Ausubel' },
      { id: 'd', texto: 'Skinner' },
    ],
    correta: 'b',
    explicacao: 'Vygotsky desenvolveu o conceito de ZDP: distância entre o que a criança faz sozinha e com ajuda.',
  },
  {
    id: 'med-primario-q-05',
    pergunta: 'No ensino primário angolano, a classificação "Suficiente (S)" corresponde a:',
    opcoes: [
      { id: 'a', texto: '8-10 valores' },
      { id: 'b', texto: '6-7 valores' },
      { id: 'c', texto: '5 valores' },
      { id: 'd', texto: '<5 valores' },
    ],
    correta: 'c',
    explicacao: 'Suficiente (S) corresponde a 5 valores na escala de classificação do ensino primário.',
  },
];

const medPrimarioGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-primario-gap-01',
    subject: 'Psicologia Infantil',
    topicName: 'Estádios de Desenvolvimento de Piaget',
    accuracy: 30,
    totalQuestions: 20,
    correctAnswers: 6,
    errorReason: 'Confusão entre os estádios de desenvolvimento e as idades correspondentes, especialmente operações concretas vs formais.',
    recommendedAction: 'Criar tabela com os 4 estádios de Piaget, idades e características principais.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-primario-drill-01',
        question: 'Qual estádio de Piaget se inicia aos 12 anos?',
        options: ['Sensório-motor', 'Pré-operatório', 'Operações concretas', 'Operações formais'],
        correctIndex: 3,
        explanation: 'Operações formais (12+ anos): pensamento abstracto, lógico e hipotético-dedutivo.',
      },
    ],
  },
  {
    id: 'med-primario-gap-02',
    subject: 'Alfabetização',
    topicName: 'Fases da Escrita (Emília Ferreiro)',
    accuracy: 40,
    totalQuestions: 18,
    correctAnswers: 7,
    errorReason: 'Dificuldade em distinguir as fases pré-silábica, silábica, silábico-alfabética e alfabética.',
    recommendedAction: 'Praticar a classificação de escritas de crianças nas diferentes fases de alfabetização.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-primario-drill-02',
        question: 'Uma criança que escreve "C" para "casa" (sílaba CA) está na fase:',
        options: ['Pré-silábica', 'Silábica', 'Silábico-alfabética', 'Alfabética'],
        correctIndex: 1,
        explanation: 'Na fase silábica, cada letra representa uma sílaba.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 8. MED - ENSINO SECUNDÁRIO (1º e 2º Ciclo)
// ──────────────────────────────────────────────────────────────

const medSecundarioChapters: SubCareerChapter[] = [
  {
    id: 'med-sec-cap-01', numero: 1,
    titulo: 'Psicologia do Desenvolvimento do Adolescente',
    duracao: '30 min',
    conteudo: `
**Psicologia do Desenvolvimento do Adolescente**

**I. ADOLESCÊNCIA - CARACTERÍSTICAS GERAIS**

Período de transição entre a infância e a idade adulta (aproximadamente 12-18 anos), marcado por transformações biológicas, psicológicas e sociais.

**II. DESENVOLVIMENTO COGNITIVO**

Segundo Piaget, o adolescente encontra-se no estádio das operações formais:
- Pensamento abstracto
- Raciocínio hipotético-dedutivo
- Capacidade de formular hipóteses
- Pensamento sobre possibilidades
- Metacognição (pensar sobre o pensamento)

**III. DESENVOLVIMENTO PSICOSSOCIAL (Erikson)**

O adolescente enfrenta a crise identidade vs confusão de papéis (5ª fase):
- Exploração de diferentes papéis e identidades
- Moratória psicossocial
- Pressão dos pares
- Formação da identidade pessoal e profissional

**IV. IMPLICAÇÕES PEDAGÓGICAS**

- Importância do diálogo e debate
- Aprendizagem baseada em problemas e projectos
- Estímulo ao pensamento crítico
- Respeito pela autonomia crescente
- Mediação de conflitos interpessoais
`.trim()
  },
  {
    id: 'med-sec-cap-02', numero: 2,
    titulo: 'Lei de Bases do Sistema de Educação (Lei 17/16)',
    duracao: '25 min',
    conteudo: `
**Lei de Bases do Sistema de Educação - Subsistemas**

**I. ESTRUTURA DO SISTEMA EDUCATIVO**

**Ensino Secundário I Ciclo (7ª-9ª Classe):** 3 anos, consolidação de conhecimentos básicos e iniciação à diversificação curricular.

**Ensino Secundário II Ciclo (10ª-12ª Classe):** 3 anos, aprofundamento com áreas de especialização (Ciências, Humanidades, Técnico).

**II. OBJECTIVOS DO ENSINO SECUNDÁRIO**

- Desenvolver o raciocínio lógico e abstracto
- Aprofundar conhecimentos científicos e humanísticos
- Preparar para o ensino superior ou mercado de trabalho
- Formar cidadãos críticos e participativos
- Promover valores de cidadania e patriotismo

**III. CURRÍCULO DO ENSINO SECUNDÁRIO**

**Tronco comum (todas as áreas):** Português, Matemática, Inglês, Educação Física, Educação Moral e Cívica.

**Áreas de especialização (II Ciclo):**
- Ciências e Tecnologias
- Ciências Económico-Jurídicas
- Humanidades
- Artes Visuais

**IV. AVALIAÇÃO NO ENSINO SECUNDÁRIO**

- Avaliação formativa e sumativa
- Testes, trabalhos, projectos
- Exames nacionais (10ª, 12ª classes)
- Escala: 0-20 valores
`.trim()
  },
  {
    id: 'med-sec-cap-03', numero: 3,
    titulo: 'Didática Específica para o Ensino Secundário',
    duracao: '25 min',
    conteudo: `
**Didática no Ensino Secundário Angolano**

**I. METODOLOGIAS PARA O SECUNDÁRIO**

- Aula expositiva dialogada
- Trabalho de projecto interdisciplinar
- Seminários e debates orientados
- Resolução de problemas complexos
- Laboratórios experimentais
- Estudo autónomo e pesquisa

**II. PLANIFICAÇÃO DIFERENCIADA**

O professor deve adaptar estratégias considerando:
- Diferenças individuais dos alunos
- Contexto sociocultural
- Recursos disponíveis
- Objectivos específicos de cada disciplina

**III. GESTÃO DA SALA DE AULA**

- Estabelecimento de regras claras
- Promoção de um ambiente participativo
- Mediação de conflitos
- Estímulo à cooperação
- Feedback construtivo

**IV. RECURSOS DIDÁCTICOS**

- Manuais escolares aprovados pelo MED
- Tecnologias de informação e comunicação (TIC)
- Laboratórios de ciências
- Biblioteca escolar
`.trim()
  },
  {
    id: 'med-sec-cap-04', numero: 4,
    titulo: 'Estatuto da Carreira Docente',
    duracao: '25 min',
    conteudo: `
**Estatuto da Carreira Docente em Angola**

**I. DIREITOS DO PROFESSOR**

- Remuneração justa e pontual
- Formação contínua gratuita
- Progressão na carreira
- Estabilidade profissional
- Participação na gestão escolar

**II. DEVERES DO PROFESSOR**

- Cumprir o programa curricular
- Planificar e avaliar as aprendizagens
- Actualizar-se científica e pedagogicamente
- Respeitar a dignidade dos alunos
- Colaborar com a comunidade educativa

**III. FORMAÇÃO DE PROFESSORES**

- Nível Superior (licenciatura) para o secundário
- Nível Médio para o primário
- Formação em serviço e contínua

**IV. AVALIAÇÃO DE DESEMPENHO**

Realizada periodicamente, considera:
- Resultados dos alunos
- Prática pedagógica
- Participação na escola
- Actualização profissional
- Relacionamento interpessoal
`.trim()
  },
  {
    id: 'med-sec-cap-05', numero: 5,
    titulo: 'Reformas Educativas Angolanas e Currículo',
    duracao: '25 min',
    conteudo: `
**Reformas Educativas em Angola**

**I. REFORMA EDUCATIVA DE 2001 (LEI 13/01)**

Substituiu o sistema anterior e introduziu:
- Estrutura actual de 6+3+3 anos
- Ensino primário obrigatório e gratuito
- Novos currículos e programas
- Formação de professores em massa

**II. REVISÃO DE 2016 (LEI 17/16)**

Nova Lei de Bases:
- Ajustes nos currículos
- Introdução de novas disciplinas
- Flexibilização curricular
- Ênfase na avaliação contínua
- Integração das TIC no ensino

**III. COMPETÊNCIAS DO PERFIL DO ALUNO ANGOLANO**

- Competências cognitivas (saber)
- Competências socioemocionais (ser)
- Competências práticas (saber-fazer)
- Valores éticos e cívicos
- Identidade nacional e patriotismo

**IV. DESAFIOS ACTUAIS DA EDUCAÇÃO EM ANGOLA**

- Qualidade do ensino e aprendizagem
- Formação e valorização de professores
- Infra-estruturas escolares
- Redução do abandono escolar
- Equidade no acesso
`.trim()
  },
];

const medSecundarioQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-sec-q-01',
    pergunta: 'O adolescente (12+ anos) encontra-se no estádio de Piaget chamado:',
    opcoes: [
      { id: 'a', texto: 'Sensório-motor' },
      { id: 'b', texto: 'Operações concretas' },
      { id: 'c', texto: 'Operações formais' },
      { id: 'd', texto: 'Pré-operatório' },
    ],
    correta: 'c',
    explicacao: 'Operações formais (12+ anos): pensamento abstracto, hipotético-dedutivo e raciocínio sobre possibilidades.',
  },
  {
    id: 'med-sec-q-02',
    pergunta: 'A crise psicossocial do adolescente segundo Erikson é:',
    opcoes: [
      { id: 'a', texto: 'Confiança vs Desconfiança' },
      { id: 'b', texto: 'Identidade vs Confusão de papéis' },
      { id: 'c', texto: 'Intimidade vs Isolamento' },
      { id: 'd', texto: 'Generatividade vs Estagnação' },
    ],
    correta: 'b',
    explicacao: 'O adolescente enfrenta a crise identidade vs confusão de papéis, explorando diferentes identidades e papéis sociais.',
  },
  {
    id: 'med-sec-q-03',
    pergunta: 'O Ensino Secundário I Ciclo em Angola compreende:',
    opcoes: [
      { id: 'a', texto: '1ª a 6ª Classe' },
      { id: 'b', texto: '7ª a 9ª Classe' },
      { id: 'c', texto: '10ª a 12ª Classe' },
      { id: 'd', texto: '5ª a 8ª Classe' },
    ],
    correta: 'b',
    explicacao: 'O I Ciclo do Ensino Secundário compreende as classes 7ª, 8ª e 9ª (3 anos).',
  },
  {
    id: 'med-sec-q-04',
    pergunta: 'Qual dos seguintes NÃO é um direito do professor em Angola?',
    opcoes: [
      { id: 'a', texto: 'Remuneração justa' },
      { id: 'b', texto: 'Formação contínua gratuita' },
      { id: 'c', texto: 'Progressão na carreira' },
      { id: 'd', texto: 'Receber ofertas dos alunos' },
    ],
    correta: 'd',
    explicacao: 'Receber ofertas ou benefícios dos alunos não é um direito, mas sim uma prática contrária à ética profissional.',
  },
  {
    id: 'med-sec-q-05',
    pergunta: 'A Lei de Bases do Sistema de Educação actualmente em vigor é:',
    opcoes: [
      { id: 'a', texto: 'Lei 13/01 (2001)' },
      { id: 'b', texto: 'Lei 17/16 (2016)' },
      { id: 'c', texto: 'Lei 21/92 (1992)' },
      { id: 'd', texto: 'Lei 3/10 (2010)' },
    ],
    correta: 'b',
    explicacao: 'A Lei 17/16, de 7 de Outubro, é a actual Lei de Bases do Sistema de Educação em Angola.',
  },
];

const medSecundarioGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-sec-gap-01',
    subject: 'Psicologia do Adolescente',
    topicName: 'Crise Identitária (Erikson)',
    accuracy: 35,
    totalQuestions: 18,
    correctAnswers: 6,
    errorReason: 'Dificuldade em associar as crises psicossociais de Erikson com as respectivas faixas etárias.',
    recommendedAction: 'Elaborar cronograma das 8 fases de Erikson com idade e crise psicossocial correspondente.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-sec-drill-01',
        question: 'A crise "Iniciativa vs Culpa" corresponde a qual faixa etária segundo Erikson?',
        options: ['0-1 ano', '1-3 anos', '3-6 anos', '6-12 anos'],
        correctIndex: 2,
        explanation: 'A crise "Iniciativa vs Culpa" (3ª fase) ocorre entre os 3-6 anos (idade pré-escolar).',
      },
    ],
  },
  {
    id: 'med-sec-gap-02',
    subject: 'Lei de Bases da Educação',
    topicName: 'Ciclos e Duração dos Subsistemas',
    accuracy: 50,
    totalQuestions: 20,
    correctAnswers: 10,
    errorReason: 'Confusão na duração exacta de cada subsistema (6+3+3).',
    recommendedAction: 'Criar quadro-resumo com os subsistemas e a duração em anos de cada um.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'med-sec-drill-02',
        question: 'O Ensino Geral completo (Primário + Secundário) dura:',
        options: ['9 anos', '12 anos', '6 anos', '10 anos'],
        correctIndex: 1,
        explanation: 'O ensino geral completo: Primário (6) + I Ciclo (3) + II Ciclo (3) = 12 anos.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 9. MED - PROFESSOR DE MATEMÁTICA
// ──────────────────────────────────────────────────────────────

const medMatematicaChapters: SubCareerChapter[] = [
  {
    id: 'med-matematica-cap-01', numero: 1,
    titulo: 'Didática da Matemática e Metodologias de Ensino',
    duracao: '30 min',
    conteudo: `
**Didática da Matemática**

**I. PRINCÍPIOS DO ENSINO DA MATEMÁTICA**

- Partir do concreto para o abstracto
- Relacionar com situações do quotidiano
- Promover a resolução de problemas
- Valorizar o raciocínio e a comunicação matemática
- Utilizar materiais manipuláveis

**II. CAMPOS MATEMÁTICOS NO PROGRAMA DE ANGOLA**

- Números e Operações
- Geometria e Medida
- Organização e Tratamento de Dados
- Álgebra (introdução gradual)
- Raciocínio Matemático

**III. METODOLOGIAS ESPECÍFICAS**

- Resolução de problemas (Polya)
- Modelação matemática
- Jogos matemáticos
- Trabalho de projecto
- Utilização de materiais manipuláveis

**IV. ERROS E DIFICULDADES FREQUENTES**

- Operações básicas (adição, subtracção com transporte)
- Frações: comparação e operações
- Geometria: noções espaciais
- Resolução de problemas: interpretação
`.trim()
  },
  {
    id: 'med-matematica-cap-02', numero: 2,
    titulo: 'Conteúdos Programáticos — Números e Operações',
    duracao: '30 min',
    conteudo: `
**Conteúdos de Números e Operações**

**I. ENSINO PRIMÁRIO (1ª-6ª CLASSE)**

- Números naturais: representação, ordenação, operações
- Sistema de numeração decimal
- Adição, subtracção, multiplicação, divisão
- Noções de frações (metade, terço, quarto)
- Múltiplos e divisores

**II. ENSINO SECUNDÁRIO I CICLO (7ª-9ª)**

- Números inteiros relativos
- Números racionais: frações, decimais, percentagens
- Potências de expoente natural
- Raiz quadrada
- Expressões numéricas

**III. ENSINO SECUNDÁRIO II CICLO (10ª-12ª)**

- Números reais: racionais e irracionais
- Intervalos de números reais
- Potências de expoente inteiro e racional
- Logaritmos (definição e propriedades)
- Números complexos (introdução)
`.trim()
  },
  {
    id: 'med-matematica-cap-03', numero: 3,
    titulo: 'Conteúdos Programáticos — Geometria e Álgebra',
    duracao: '30 min',
    conteudo: `
**Geometria e Álgebra no Currículo Angolano**

**I. GEOMETRIA**

**Primário:** Figuras geométricas (círculo, quadrado, triângulo), perímetro, área.

**I Ciclo:** Ângulos, triângulos (classificação, teorema de Pitágoras), quadriláteros, circunferência, área e volume.

**II Ciclo:** Geometria analítica (ponto, recta, circunferência), trigonometria (razões trigonométricas, lei dos senos e cossenos), geometria no espaço.

**II. ÁLGEBRA**

**I Ciclo:** Expressões algébricas, equações do 1º grau, sistemas de equações.

**II Ciclo:** Funções (afim, quadrática, exponencial, logarítmica), inequações, sucessões, limites, derivadas.

**III. METODOLOGIAS PARA GEOMETRIA E ÁLGEBRA**

- Utilização de materiais manipuláveis para geometria
- Visualização e representação gráfica
- Generalização de padrões
- Conexão com situações reais
`.trim()
  },
  {
    id: 'med-matematica-cap-04', numero: 4,
    titulo: 'Resolução de Problemas e Raciocínio Matemático',
    duracao: '25 min',
    conteudo: `
**Resolução de Problemas**

**I. MÉTODO DE POLYA (4 PASSOS)**

1. Compreender o problema: identificar dados e objectivo
2. Elaborar um plano: escolher estratégia
3. Executar o plano: implementar a estratégia
4. Rever e verificar: confirmar a solução

**II. ESTRATÉGIAS DE RESOLUÇÃO**

- Tentativa e erro
- Fazer um diagrama/tabela
- Identificar padrões
- Simplificar o problema
- Resolver um problema equivalente
- Trabalhar do fim para o início

**III. RACIOCÍNIO MATEMÁTICO**

- Indutivo: do particular para o geral (padrões)
- Dedutivo: do geral para o particular (provas)
- Proporcional: relações de proporcionalidade
- Espacial: visualização de formas e relações
`.trim()
  },
  {
    id: 'med-matematica-cap-05', numero: 5,
    titulo: 'Avaliação em Matemática',
    duracao: '20 min',
    conteudo: `
**Avaliação das Aprendizagens em Matemática**

**I. TIPOS DE AVALIAÇÃO**

- Diagnóstica: identificar conhecimentos prévios
- Formativa: feedback contínuo ao aluno
- Sumativa: balanço final

**II. INSTRUMENTOS ESPECÍFICOS**

- Testes escritos (adequados ao nível)
- Fichas de trabalho
- Observação directa
- Trabalhos de projecto
- Portefólio

**III. CRITÉRIOS DE AVALIAÇÃO**

- Correcção dos procedimentos
- Adequação das estratégias
- Clareza na comunicação
- Capacidade de raciocínio
- Persistência na resolução

**IV. RETROALIMENTAÇÃO (FEEDBACK)**

- Focado no processo, não apenas no resultado
- Identificação de erros comuns
- Sugestões de melhoria
- Valorização do progresso individual
`.trim()
  },
];

const medMatematicaQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-matematica-q-01',
    pergunta: 'O método de Polya para resolução de problemas consiste em:',
    opcoes: [
      { id: 'a', texto: 'Ler, escrever, calcular, verificar' },
      { id: 'b', texto: 'Compreender, planear, executar, rever' },
      { id: 'c', texto: 'Observar, experimentar, concluir, publicar' },
      { id: 'd', texto: 'Analisar, deduzir, provar, generalizar' },
    ],
    correta: 'b',
    explicacao: 'O método de Polya: 1) Compreender, 2) Planear, 3) Executar, 4) Rever.',
  },
  {
    id: 'med-matematica-q-02',
    pergunta: 'O teorema de Pitágoras é introduzido em qual nível de ensino?',
    opcoes: [
      { id: 'a', texto: 'Ensino Primário (3ª classe)' },
      { id: 'b', texto: 'I Ciclo do Secundário (7ª-9ª)' },
      { id: 'c', texto: 'II Ciclo do Secundário (10ª-12ª)' },
      { id: 'd', texto: 'Apenas no Ensino Superior' },
    ],
    correta: 'b',
    explicacao: 'O Teorema de Pitágoras é introduzido no I Ciclo do Ensino Secundário (7ª-9ª classe).',
  },
  {
    id: 'med-matematica-q-03',
    pergunta: 'No currículo angolano, os números inteiros relativos são introduzidos no:',
    opcoes: [
      { id: 'a', texto: '1ª classe' },
      { id: 'b', texto: '4ª classe' },
      { id: 'c', texto: 'I Ciclo do Secundário (7ª-9ª)' },
      { id: 'd', texto: 'II Ciclo do Secundário (10ª-12ª)' },
    ],
    correta: 'c',
    explicacao: 'Os números inteiros relativos são introduzidos no I Ciclo do Ensino Secundário.',
  },
  {
    id: 'med-matematica-q-04',
    pergunta: 'O raciocínio que vai do particular para o geral (padrões, regularidades) é:',
    opcoes: [
      { id: 'a', texto: 'Dedutivo' },
      { id: 'b', texto: 'Indutivo' },
      { id: 'c', texto: 'Analógico' },
      { id: 'd', texto: 'Proporcional' },
    ],
    correta: 'b',
    explicacao: 'O raciocínio indutivo parte do particular para o geral, identificando padrões e regularidades.',
  },
  {
    id: 'med-matematica-q-05',
    pergunta: 'Qual instrumento de avaliação é mais adequado para avaliar a capacidade de resolução de problemas?',
    opcoes: [
      { id: 'a', texto: 'Teste de verdadeiro/falso' },
      { id: 'b', texto: 'Prova de desenvolvimento com problemas' },
      { id: 'c', texto: 'Questionário oral' },
      { id: 'd', texto: 'Lista de verificação' },
    ],
    correta: 'b',
    explicacao: 'A prova de desenvolvimento com problemas permite avaliar o raciocínio, as estratégias e a comunicação do aluno.',
  },
];

const medMatematicaGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-matematica-gap-01',
    subject: 'Didática da Matemática',
    topicName: 'Metodologia de Resolução de Problemas (Polya)',
    accuracy: 35,
    totalQuestions: 16,
    correctAnswers: 6,
    errorReason: 'Dificuldade em aplicar correctamente as 4 etapas de Polya e em ensinar estratégias de resolução aos alunos.',
    recommendedAction: 'Praticar com problemas reais de concursos aplicando sistematicamente o método de Polya.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-matematica-drill-01',
        question: 'Na etapa "Elaborar um plano" do método de Polya, o aluno deve:',
        options: [
          'Ler o problema rapidamente',
          'Escolher uma estratégia de resolução',
          'Escrever a resposta final',
          'Verificar se a solução está correcta',
        ],
        correctIndex: 1,
        explanation: 'A 2ª etapa de Polya é elaborar um plano, escolhendo a estratégia mais adequada.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 10. MED - PROFESSOR DE LÍNGUA PORTUGUESA
// ──────────────────────────────────────────────────────────────

const medPortuguesChapters: SubCareerChapter[] = [
  {
    id: 'med-portugues-cap-01', numero: 1,
    titulo: 'Didática da Língua Portuguesa',
    duracao: '30 min',
    conteudo: `
**Didática da Língua Portuguesa**

**I. ENSINO DA LÍNGUA MATERNA E NÃO MATERNA**

Em Angola, o Português é língua oficial e de escolarização, mas para muitos alunos é segunda língua. O professor deve:
- Considerar o multilinguismo angolano
- Valorizar as línguas nacionais
- Usar abordagem contrastiva
- Promover competências comunicativas

**II. COMPETÊNCIAS LINGUÍSTICAS FUNDAMENTAIS**

- Compreensão oral (ouvir/entender)
- Expressão oral (falar)
- Compreensão escrita (ler)
- Expressão escrita (escrever)

**III. METODOLOGIAS DE ENSINO**

- Abordagem comunicativa
- Ensino baseado em textos
- Gramática contextualizada
- Projectos de leitura e escrita
- Jogos linguísticos
`.trim()
  },
  {
    id: 'med-portugues-cap-02', numero: 2,
    titulo: 'Gramática Pedagógica — Morfologia e Sintaxe',
    duracao: '30 min',
    conteudo: `
**Gramática Pedagógica**

**I. CLASSES DE PALAVRAS (MORFOLOGIA)**

- Nome (substantivo): comum, próprio, concreto, abstracto
- Verbo: regulares, irregulares, modos (indicativo, conjuntivo, imperativo), tempos
- Adjectivo: qualificativo, numeral, relacional
- Determinante: artigo, demonstrativo, possessivo
- Pronome: pessoal, possessivo, demonstrativo, relativo
- Advérbio: de modo, tempo, lugar, quantidade, negação
- Preposição: simples, contraídas
- Conjunção: coordenativa, subordinativa

**II. SINTAXE**

- Frase: simples, complexa (coordenação, subordinação)
- Sujeito: simples, composto, nulo (subentendido, indeterminado)
- Predicado: verbal, nominal, verbo-nominal
- Complementos: directo, indirecto, oblíquo, agente da passiva
- Modificadores: do grupo verbal, da frase
`.trim()
  },
  {
    id: 'med-portugues-cap-03', numero: 3,
    titulo: 'Literatura Infantojuvenil e Leitura',
    duracao: '25 min',
    conteudo: `
**Literatura e Promoção da Leitura**

**I. GÉNEROS LITERÁRIOS NO ENSINO**

- Narrativo: conto, fábula, lenda, romance
- Lírico: poema, soneto, cantiga
- Dramático: texto dramático, acto, cena
- Texto não literário: notícia, reportagem, artigo de opinião

**II. LITERATURA ANGOLANA NO CURRÍCULO**

Autores recomendados:
- Agostinho Neto (poesia)
- José Luandino Vieira (narrativa)
- Pepetela (romance)
- Ondjaki (literatura contemporânea)
- Ana Paula Tavares (poesia)

**III. PROMOÇÃO DA LEITURA**

- Criação de cantinhos de leitura
- Clubes de leitura
- Feiras do livro escolar
- Leitura expressiva pelo professor
- Biblioteca de turma
`.trim()
  },
  {
    id: 'med-portugues-cap-04', numero: 4,
    titulo: 'Conteúdos Programáticos — Programas de Português',
    duracao: '25 min',
    conteudo: `
**Conteúdos Programáticos de Língua Portuguesa**

**I. ENSINO PRIMÁRIO (1ª-6ª CLASSE)**

- Alfabeto e ortografia
- Leitura e interpretação de textos simples
- Produção de frases e pequenos textos
- Classes de palavras (introdução)
- Pontuação básica

**II. ENSINO SECUNDÁRIO I CICLO (7ª-9ª)**

- Morfologia aprofundada
- Sintaxe da frase simples
- Tipos de texto: narrativo, descritivo, dialogal
- Literatura oral tradicional (provérbios, adivinhas)
- Texto poético

**III. ENSINO SECUNDÁRIO II CICLO (10ª-12ª)**

- Sintaxe da frase complexa
- Funcionamento da língua (semântica, pragmática)
- Textos literários angolanos e lusófonos
- Argumentação e retórica
- Textos dos media
`.trim()
  },
  {
    id: 'med-portugues-cap-05', numero: 5,
    titulo: 'Avaliação em Língua Portuguesa',
    duracao: '20 min',
    conteudo: `
**Avaliação das Aprendizagens em Português**

**I. DIMENSÕES AVALIATIVAS**

- Leitura: fluência, compreensão, interpretação
- Escrita: ortografia, coerência, coesão, criatividade
- Oralidade: expressão, compreensão, interacção
- Conhecimento explícito da língua (gramática)

**II. INSTRUMENTOS DE AVALIAÇÃO**

- Provas escritas (compreensão, gramática, produção textual)
- Provas orais (leitura, exposição, debate)
- Fichas de leitura
- Portefólio
- Grelhas de observação (oralidade)

**III. CRITÉRIOS PARA PRODUÇÃO ESCRITA**

- Adequação ao tema e ao género textual
- Estrutura e organização
- Correcção ortográfica e gramatical
- Vocabulário adequado
- Originalidade e criatividade
`.trim()
  },
];

const medPortuguesQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-portugues-q-01',
    pergunta: 'Em Angola, o Português é língua oficial mas para muitos alunos é:',
    opcoes: [
      { id: 'a', texto: 'Língua materna' },
      { id: 'b', texto: 'Segunda língua ou língua não materna' },
      { id: 'c', texto: 'Língua estrangeira' },
      { id: 'd', texto: 'Língua morta' },
    ],
    correta: 'b',
    explicacao: 'Para muitos alunos angolanos, o Português é segunda língua, pois as línguas nacionais (Umbundu, Kimbundu, Kikongo) são maternas.',
  },
  {
    id: 'med-portugues-q-02',
    pergunta: '"O menino correu rapidamente." — "Rapidamente" é:',
    opcoes: [
      { id: 'a', texto: 'Adjectivo' },
      { id: 'b', texto: 'Advérbio de modo' },
      { id: 'c', texto: 'Verbo' },
      { id: 'd', texto: 'Preposição' },
    ],
    correta: 'b',
    explicacao: '"Rapidamente" é um advérbio de modo, indicando a forma como a acção foi realizada.',
  },
  {
    id: 'med-portugues-q-03',
    pergunta: 'Qual autor da literatura angolana é conhecido pela obra "Mayombe"?',
    opcoes: [
      { id: 'a', texto: 'Agostinho Neto' },
      { id: 'b', texto: 'Pepetela' },
      { id: 'c', texto: 'Ondjaki' },
      { id: 'd', texto: 'Ana Paula Tavares' },
    ],
    correta: 'b',
    explicacao: '"Mayombe" é um romance de Pepetela sobre a luta de libertação nacional.',
  },
  {
    id: 'med-portugues-q-04',
    pergunta: 'Na frase "O aluno que estudou passou no exame", "que" é:',
    opcoes: [
      { id: 'a', texto: 'Preposição' },
      { id: 'b', texto: 'Pronome relativo' },
      { id: 'c', texto: 'Conjunção coordenativa' },
      { id: 'd', texto: 'Artigo' },
    ],
    correta: 'b',
    explicacao: '"Que" é pronome relativo, retomando "aluno" e introduzindo uma oração subordinada adjectiva relativa.',
  },
  {
    id: 'med-portugues-q-05',
    pergunta: 'No ensino da produção escrita, o critério de "coesão textual" refere-se a:',
    opcoes: [
      { id: 'a', texto: 'Ortografia correcta das palavras' },
      { id: 'b', texto: 'Conexão lógica entre as partes do texto' },
      { id: 'c', texto: 'Quantidade de parágrafos' },
      { id: 'd', texto: 'Tamanho das frases' },
    ],
    correta: 'b',
    explicacao: 'Coesão textual refere-se aos mecanismos linguísticos que estabelecem conexão entre as partes do texto.',
  },
];

const medPortuguesGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-portugues-gap-01',
    subject: 'Ensino do Português como L2',
    topicName: 'Abordagem Contrastiva e Multilinguismo',
    accuracy: 32,
    totalQuestions: 18,
    correctAnswers: 6,
    errorReason: 'Dificuldade em aplicar estratégias de ensino do Português como segunda língua em contexto multilingue.',
    recommendedAction: 'Estudar metodologias de ensino de PL2 (Português Língua Segunda) e abordagem contrastiva com línguas nacionais.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-portugues-drill-01',
        question: 'Num contexto multilingue, a melhor abordagem para ensinar Português é:',
        options: [
          'Proibir o uso de línguas nacionais na sala',
          'Usar abordagem contrastiva valorizando as línguas dos alunos',
          'Ensinar apenas gramática normativa',
          'Ignorar as diferenças linguísticas',
        ],
        correctIndex: 1,
        explanation: 'A abordagem contrastiva valoriza as línguas nacionais e usa as diferenças para facilitar a aprendizagem do Português.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 11. MED - PROFESSOR DE CIÊNCIAS NATURAIS
// ──────────────────────────────────────────────────────────────

const medCienciasChapters: SubCareerChapter[] = [
  {
    id: 'med-ciencias-cap-01', numero: 1,
    titulo: 'Didática das Ciências Naturais',
    duracao: '30 min',
    conteudo: `
**Didática das Ciências Naturais**

**I. ENSINO DAS CIÊNCIAS - FUNDAMENTOS**

O ensino das ciências naturais visa desenvolver:
- Curiosidade científica
- Método científico (observação, hipótese, experimentação, conclusão)
- Pensamento crítico
- Consciência ambiental

**II. METODOLOGIAS ACTIVAS**

- Aprendizagem baseada na investigação (inquiry-based learning)
- Experimentação e trabalho laboratorial
- Estudo do meio e saídas de campo
- Projectos interdisciplinares
- Utilização de modelos e simulações

**III. IMPORTÂNCIA DO TRABALHO EXPERIMENTAL**

O trabalho laboratorial é essencial no ensino das ciências:
- Observação directa de fenómenos
- Manipulação de materiais e instrumentos
- Registo e tratamento de dados
- Formulação de conclusões baseadas em evidências
`.trim()
  },
  {
    id: 'med-ciencias-cap-02', numero: 2,
    titulo: 'Biologia Humana e Saúde no Currículo',
    duracao: '30 min',
    conteudo: `
**Biologia Humana no Currículo Angolano**

**I. CORPO HUMANO - SISTEMAS FUNDAMENTAIS**

- Sistema digestivo: digestão, absorção, nutrientes
- Sistema respiratório: ventilação, hematose
- Sistema circulatório: coração, vasos, sangue
- Sistema excretor: rins, urina, homeostase
- Sistema nervoso: neurónios, acto voluntário e reflexo
- Sistema hormonal: glândulas, hormonas, regulação

**II. SAÚDE E DOENÇA**

- Nutrição e alimentação saudável
- Higiene pessoal e comunitária
- Doenças transmissíveis (malária, tuberculose, HIV)
- Vacinação e imunidade
- Saúde pública e saneamento básico

**III. REPRODUÇÃO E SEXUALIDADE**

- Sistemas reprodutores masculino e feminino
- Ciclo menstrual e fecundação
- Desenvolvimento embrionário
- Puberdade e adolescência
- IST e métodos contraceptivos
`.trim()
  },
  {
    id: 'med-ciencias-cap-03', numero: 3,
    titulo: 'Ecologia e Educação Ambiental',
    duracao: '25 min',
    conteudo: `
**Ecologia e Educação Ambiental**

**I. CONCEITOS FUNDAMENTAIS**

- Ecossistema: factores bióticos e abióticos
- Cadeias e teias alimentares
- Ciclos biogeoquímicos (água, carbono, nitrogénio)
- Biodiversidade
- Relações ecológicas (intra/interespecíficas)

**II. RECURSOS NATURAIS DE ANGOLA**

- Recursos hídricos: rios (Kwanza, Cunene, Zambeze), lagoas
- Recursos florestais: floresta do Maiombe
- Recursos minerais: diamantes, petróleo, ferro
- Recursos energéticos: hidroeléctrica, solar

**III. PROBLEMAS AMBIENTAIS EM ANGOLA**

- Desflorestação
- Poluição (água, ar, solo)
- Gestão de resíduos
- Caça furtiva e perda de biodiversidade
- Alterações climáticas

**IV. EDUCAÇÃO AMBIENTAL**

- Preservação dos recursos naturais
- Desenvolvimento sustentável
- Reciclagem e redução de resíduos
- Conservação dos ecossistemas
`.trim()
  },
  {
    id: 'med-ciencias-cap-04', numero: 4,
    titulo: 'Conteúdos Programáticos de Ciências Naturais',
    duracao: '25 min',
    conteudo: `
**Conteúdos Programáticos por Nível de Ensino**

**I. ENSINO PRIMÁRIO (ESTUDO DO MEIO / CIÊNCIAS)**

- O corpo humano (partes, órgãos dos sentidos)
- Alimentação e higiene
- Animais e plantas do meio local
- O ar, a água e o solo
- O dia e a noite, estações do ano

**II. ENSINO SECUNDÁRIO I CICLO**

- Organização dos seres vivos (célula, tecidos, órgãos)
- Sistemas do corpo humano
- Reprodução e sexualidade
- Ecossistemas
- Rochas e minerais
- Fenómenos físicos e químicos elementares

**III. ENSINO SECUNDÁRIO II CICLO**

- Genética (DNA, genes, hereditariedade)
- Evolução das espécies
- Biologia celular e molecular
- Bioquímica
- Geodinâmica interna e externa
- Física e Química (conforme área)
`.trim()
  },
  {
    id: 'med-ciencias-cap-05', numero: 5,
    titulo: 'Trabalho Laboratorial e Segurança',
    duracao: '20 min',
    conteudo: `
**Trabalho Laboratorial no Ensino das Ciências**

**I. TIPOS DE TRABALHO LABORATORIAL**

- Demonstração (professor executa, alunos observam)
- Verificação (alunos confirmam teoria)
- Descoberta (alunos investigam)
- Projecto (alunos planificam e executam)

**II. NORMAS DE SEGURANÇA NO LABORATÓRIO**

- Uso de bata e óculos de protecção
- Identificação de produtos químicos (rótulos)
- Manuseamento correcto de material de vidro
- Descarte de resíduos
- Kit de primeiros socorros

**III. MATERIAL DE LABORATÓRIO BÁSICO**

- Microscópio óptico (manuseamento, focagem)
- Tubos de ensaio, gobelés, provetas
- Balança, termómetro
- Lâminas e lamínulas
- Material de dissecação
`.trim()
  },
];

const medCienciasQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-ciencias-q-01',
    pergunta: 'O método científico no ensino das ciências envolve sequencialmente:',
    opcoes: [
      { id: 'a', texto: 'Teoria, prática, avaliação' },
      { id: 'b', texto: 'Observação, hipótese, experimentação, conclusão' },
      { id: 'c', texto: 'Leitura, memorização, repetição' },
      { id: 'd', texto: 'Pesquisa, cópia, apresentação' },
    ],
    correta: 'b',
    explicacao: 'O método científico segue: observação → hipótese → experimentação → análise → conclusão.',
  },
  {
    id: 'med-ciencias-q-02',
    pergunta: 'A floresta do Maiombe, um dos recursos florestais de Angola, localiza-se na província de:',
    opcoes: [
      { id: 'a', texto: 'Luanda' },
      { id: 'b', texto: 'Cabinda' },
      { id: 'c', texto: 'Huíla' },
      { id: 'd', texto: 'Moxico' },
    ],
    correta: 'b',
    explicacao: 'A floresta do Maiombe localiza-se na província de Cabinda, sendo uma das maiores reservas florestais de Angola.',
  },
  {
    id: 'med-ciencias-q-03',
    pergunta: 'O nível básico de organização dos seres vivos é:',
    opcoes: [
      { id: 'a', texto: 'Tecido' },
      { id: 'b', texto: 'Órgão' },
      { id: 'c', texto: 'Célula' },
      { id: 'd', texto: 'Sistema' },
    ],
    correta: 'c',
    explicacao: 'A célula é a unidade básica de estrutura e função dos seres vivos.',
  },
  {
    id: 'med-ciencias-q-04',
    pergunta: 'Qual dos seguintes NÃO é um problema ambiental relevante em Angola?',
    opcoes: [
      { id: 'a', texto: 'Desflorestação' },
      { id: 'b', texto: 'Poluição dos rios' },
      { id: 'c', texto: 'Excesso de zonas verdes urbanas' },
      { id: 'd', texto: 'Caça furtiva' },
    ],
    correta: 'c',
    explicacao: 'O excesso de zonas verdes não é um problema ambiental em Angola; o problema é a redução de áreas verdes.',
  },
  {
    id: 'med-ciencias-q-05',
    pergunta: 'O tipo de trabalho laboratorial onde os alunos investigam um problema sem solução conhecida é:',
    opcoes: [
      { id: 'a', texto: 'Demonstração' },
      { id: 'b', texto: 'Verificação' },
      { id: 'c', texto: 'Descoberta' },
      { id: 'd', texto: 'Repetição' },
    ],
    correta: 'c',
    explicacao: 'No trabalho de descoberta, os alunos investigam activamente um problema, formulando hipóteses e testando-as.',
  },
];

const medCienciasGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-ciencias-gap-01',
    subject: 'Didática das Ciências',
    topicName: 'Trabalho Experimental e Laboratorial',
    accuracy: 38,
    totalQuestions: 16,
    correctAnswers: 6,
    errorReason: 'Dificuldade em planificar e executar actividades laboratoriais com recursos limitados, comuns em escolas angolanas.',
    recommendedAction: 'Criar um banco de actividades laboratoriais de baixo custo usando materiais do quotidiano.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-ciencias-drill-01',
        question: 'Com recursos limitados, é possível ensinar ciências através de:',
        options: [
          'Apenas teoria, sem experimentação',
          'Experiências com materiais do quotidiano',
          'Cancelando as aulas de ciências',
          'Usando apenas livros internacionais',
        ],
        correctIndex: 1,
        explanation: 'É possível realizar experiências científicas com materiais simples e do quotidiano, promovendo aprendizagem significativa.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 11.5. MED - PROFESSOR DE HISTÓRIA
// ──────────────────────────────────────────────────────────────

const medHistoriaChapters: SubCareerChapter[] = [
  {
    id: 'med-historia-cap-01', numero: 1,
    titulo: 'Didática da História e Metodologias de Ensino',
    duracao: '30 min',
    conteudo: `
**Didática da História em Angola**

**I. ENSINO DA HISTÓRIA - FUNDAMENTOS**

O ensino da História tem como objectivos:
- Compreensão do passado como chave para entender o presente
- Desenvolvimento da consciência histórica e identidade nacional
- Formação do pensamento crítico
- Valorização do património histórico e cultural

**II. METODOLOGIAS DE ENSINO DA HISTÓRIA**

- Aula expositiva dialogada com fontes históricas
- Análise de documentos (textos, imagens, mapas)
- Trabalho com fontes orais (testemunhos)
- Visitas de estudo a museus e sítios históricos
- Linhas do tempo e mapas históricos
- Debate e simulação histórica

**III. FONTES HISTÓRICAS**

- Fontes primárias: documentos da época, testemunhos, artefactos
- Fontes secundárias: livros, artigos, documentários
- Fontes orais: tradição oral, entrevistas
- Fontes materiais: monumentos, sítios arqueológicos
`.trim()
  },
  {
    id: 'med-historia-cap-02', numero: 2,
    titulo: 'História de Angola — Período Pré-Colonial',
    duracao: '30 min',
    conteudo: `
**História de Angola — Período Pré-Colonial**

**I. REINOS E IMPÉRIOS NO TERRITÓRIO ANGOLANO**

**Reino do Kongo (séc. XIV-XVII):**
- Organização política centralizada com o Manikongo
- Capital em Mbanza Kongo (São Salvador)
- Relações diplomáticas com Portugal (séc. XV)
- Conversão ao Cristianismo (D. Afonso I)

**Reino do Ndongo (séc. XVI-XVII):**
- Liderado pelo Ngola (origem do nome Angola)
- Resistência à ocupação portuguesa (Rainha Nzinga)
- Alianças com os holandeses

**Reino da Lunda (séc. XVII-XIX):**
- Confederação de estados do Leste
- Comércio de marfim, cera e borracha
- Estrutura política descentralizada

**II. ORGANIZAÇÃO SOCIAL E ECONÓMICA**

- Agricultura, caça e pesca
- Comércio interno e de longa distância
- Organização social baseada em linhagens
- Religião tradicional (culto aos ancestrais)
`.trim()
  },
  {
    id: 'med-historia-cap-03', numero: 3,
    titulo: 'História de Angola — Período Colonial',
    duracao: '30 min',
    conteudo: `
**Angola no Período Colonial (1575-1975)**

**I. OCUPAÇÃO PORTUGUESA**

- Fundação de Luanda (1575) por Paulo Dias de Novais
- Tráfico de escravos (séc. XVII-XIX): principal economia
- Ocupação efectiva do território (séc. XIX-XX)
- Conferência de Berlim (1885) e definição de fronteiras
- Campanhas de pacificação (1900-1920)

**II. ADMINISTRAÇÃO COLONIAL**

- Estatuto do Indigenato (1926-1961): discriminação legal
- Acto Colonial (1930): política do Estado Novo
- Trabalho forçado e contrato de trabalho
- Assimilação: critérios para cidadania portuguesa

**III. RESISTÊNCIA ANTICOLONIAL**

- Revolta da Baixa de Kassanje (1961)
- Início da Luta Armada (4 de Fevereiro de 1961)
- MPLA, FNLA e UNITA: movimentos de libertação
- Guerra Colonial (1961-1974)
- 25 de Abril de 1974 e independência (11 de Novembro de 1975)
`.trim()
  },
  {
    id: 'med-historia-cap-04', numero: 4,
    titulo: 'História de África — Visão Geral',
    duracao: '25 min',
    conteudo: `
**História de África no Currículo Angolano**

**I. CIVILIZAÇÕES AFRICANAS PRÉ-COLONIAIS**

- Egipto Antigo: civilização do Nilo
- Império do Gana (séc. VIII-XI): comércio de ouro
- Império do Mali (séc. XIII-XVI): Universidade de Timbuktu
- Império Songai (séc. XV-XVI): maior império da África Ocidental
- Grande Zimbabwe: arquitectura monumental

**II. PARTILHA DE ÁFRICA (1884-1885)**

- Conferência de Berlim: divisão arbitrária do continente
- Criação de fronteiras artificiais
- Exploração de recursos naturais
- Imposição de línguas e culturas europeias

**III. DESCOLONIZAÇÃO E INDEPENDÊNCIAS**

- Primeiras independências (Gana 1957, Argélia 1962)
- Ano de África (1960): 17 independências
- Lutas de libertação nas colónias portuguesas
- Desafios pós-independência: guerras civis, desenvolvimento
`.trim()
  },
  {
    id: 'med-historia-cap-05', numero: 5,
    titulo: 'Avaliação em História e Uso de Fontes',
    duracao: '20 min',
    conteudo: `
**Avaliação das Aprendizagens em História**

**I. DIMENSÕES AVALIATIVAS**

- Conhecimento de factos e cronologias
- Compreensão de processos históricos
- Análise e interpretação de fontes
- Capacidade de argumentação histórica
- Relação passado-presente

**II. INSTRUMENTOS DE AVALIAÇÃO**

- Testes com fontes históricas
- Trabalhos de pesquisa
- Linhas do tempo
- Relatórios de visitas de estudo
- Debates e apresentações orais

**III. CRITÉRIOS ESPECÍFICOS**

- Correcção cronológica
- Utilização adequada de conceitos históricos
- Capacidade de análise de fontes
- Argumentação fundamentada
- Relação entre causas e consequências
`.trim()
  },
];

const medHistoriaQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-historia-q-01',
    pergunta: 'A capital do Reino do Kongo era:',
    opcoes: [
      { id: 'a', texto: 'Luanda' },
      { id: 'b', texto: 'Mbanza Kongo (São Salvador)' },
      { id: 'c', texto: 'Benguela' },
      { id: 'd', texto: 'Cabinda' },
    ],
    correta: 'b',
    explicacao: 'A capital do Reino do Kongo era Mbanza Kongo, actualmente São Salvador do Kongo.',
  },
  {
    id: 'med-historia-q-02',
    pergunta: 'A Conferência de Berlim (1884-1885) resultou na:',
    opcoes: [
      { id: 'a', texto: 'Unificação dos reinos africanos' },
      { id: 'b', texto: 'Partilha de África pelas potências europeias' },
      { id: 'c', texto: 'Independência de Angola' },
      { id: 'd', texto: 'Fim do tráfico de escravos' },
    ],
    correta: 'b',
    explicacao: 'A Conferência de Berlim definiu as regras para a partilha e ocupação de África pelas potências europeias.',
  },
  {
    id: 'med-historia-q-03',
    pergunta: 'A Rainha Nzinga liderou a resistência contra os portugueses no reino do:',
    opcoes: [
      { id: 'a', texto: 'Kongo' },
      { id: 'b', texto: 'Ndongo' },
      { id: 'c', texto: 'Lunda' },
      { id: 'd', texto: 'Kasanje' },
    ],
    correta: 'b',
    explicacao: 'A Rainha Nzinga Mbandi liderou a resistência do Reino do Ndongo contra a ocupação portuguesa no séc. XVII.',
  },
  {
    id: 'med-historia-q-04',
    pergunta: 'Angola tornou-se independente em:',
    opcoes: [
      { id: 'a', texto: '4 de Fevereiro de 1961' },
      { id: 'b', texto: '25 de Abril de 1974' },
      { id: 'c', texto: '11 de Novembro de 1975' },
      { id: 'd', texto: '11 de Novembro de 1974' },
    ],
    correta: 'c',
    explicacao: 'A independência de Angola foi proclamada em 11 de Novembro de 1975, com Agostinho Neto como primeiro presidente.',
  },
  {
    id: 'med-historia-q-05',
    pergunta: 'No ensino da História, um documento da época é considerado:',
    opcoes: [
      { id: 'a', texto: 'Fonte secundária' },
      { id: 'b', texto: 'Fonte primária' },
      { id: 'c', texto: 'Fonte terciária' },
      { id: 'd', texto: 'Bibliografia' },
    ],
    correta: 'b',
    explicacao: 'Fontes primárias são documentos ou objectos produzidos no período histórico estudado.',
  },
];

const medHistoriaGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-historia-gap-01',
    subject: 'História de Angola',
    topicName: 'Período Colonial e Luta de Libertação',
    accuracy: 34,
    totalQuestions: 20,
    correctAnswers: 7,
    errorReason: 'Confusão sobre as datas e os acontecimentos da luta armada (1961-1974) e os movimentos de libertação.',
    recommendedAction: 'Elaborar cronologia detalhada da Luta de Libertação Nacional com os principais acontecimentos, líderes e movimentos.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-historia-drill-01',
        question: 'O início da Luta Armada de Libertação Nacional em Angola ocorreu em:',
        options: ['11 de Novembro de 1975', '4 de Fevereiro de 1961', '25 de Abril de 1974', '15 de Março de 1961'],
        correctIndex: 1,
        explanation: 'A Luta Armada teve início a 4 de Fevereiro de 1961, com o ataque ao quartel de São Paulo e à cadeia da 7.ª Esquadra.',
      },
    ],
  },
  {
    id: 'med-historia-gap-02',
    subject: 'Didática da História',
    topicName: 'Uso de Fontes Históricas em Sala de Aula',
    accuracy: 40,
    totalQuestions: 16,
    correctAnswers: 6,
    errorReason: 'Dificuldade em planificar actividades com fontes históricas adequadas a cada nível de ensino.',
    recommendedAction: 'Criar banco de 10 actividades com fontes primárias adaptadas ao ensino primário e secundário.',
    riskLevel: 'critical',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-historia-drill-02',
        question: 'Para alunos do ensino primário, a fonte histórica mais adequada é:',
        options: ['Documento escrito complexo', 'Imagem ou objecto do quotidiano', 'Tese académica', 'Artigo científico'],
        correctIndex: 1,
        explanation: 'Imagens e objectos são fontes visuais e concretas, mais adequadas ao nível cognitivo do ensino primário.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 11.6. MED - PROFESSOR DE GEOGRAFIA
// ──────────────────────────────────────────────────────────────

const medGeografiaChapters: SubCareerChapter[] = [
  {
    id: 'med-geografia-cap-01', numero: 1,
    titulo: 'Didática da Geografia e Metodologias de Ensino',
    duracao: '30 min',
    conteudo: `
**Didática da Geografia em Angola**

**I. ENSINO DA GEOGRAFIA - FUNDAMENTOS**

O ensino da Geografia visa:
- Compreensão do espaço geográfico e sua organização
- Relação sociedade-natureza
- Desenvolvimento da consciência espacial
- Utilização de linguagem cartográfica

**II. METODOLOGIAS DE ENSINO**

- Observação directa e estudo do meio
- Leitura e interpretação de mapas
- Trabalho com imagens de satélite e SIG
- Estudos de caso regionais
- Projectos de investigação geográfica
- Saídas de campo

**III. RECURSOS DIDÁCTICOS**

- Mapas, globos, atlas
- Fotografias aéreas e satélite
- Gráficos e tabelas
- Bússola e GPS
- Estações meteorológicas escolares
`.trim()
  },
  {
    id: 'med-geografia-cap-02', numero: 2,
    titulo: 'Geografia Física de Angola',
    duracao: '30 min',
    conteudo: `
**Geografia Física de Angola**

**I. RELEVO DE ANGOLA**

- Planalto Central (médio-altitude ~1000-2000m)
- Planície litoral (faixa estreita entre 20-200km)
- Zonas montanhosas: Serra da Chela, Serra do Moco (ponto mais alto, 2620m)
- Bacia do Congo (norte) e Bacia do Okavango (sul)

**II. CLIMA**

- Tropical húmido (norte): elevada precipitação
- Tropical seco (centro): estação seca bem definida
- Semi-árido (sul): desertificação, precipitação <300mm/ano
- Temperaturas médias: 22-26°C

**III. HIDROGRAFIA**

- Principais rios: Kwanza (960km), Cunene (965km), Zambeze, Cuando
- Bacias hidrográficas principais: Kwanza, Congo (Zaire), Zambeze
- Aproveitamento: barragens hidroeléctricas (Capanda, Laúca)

**IV. VEGETAÇÃO**

- Floresta densa húmida (norte/Cabinda)
- Savana (centro e leste)
- Deserto do Namibe (sul)
- Mangais (litoral norte)
`.trim()
  },
  {
    id: 'med-geografia-cap-03', numero: 3,
    titulo: 'Geografia Humana de Angola',
    duracao: '25 min',
    conteudo: `
**Geografia Humana de Angola**

**I. POPULAÇÃO**

- Distribuição desigual: litoral densamente povoado, interior pouco povoado
- Grupos etnolinguísticos: Ovimbundo (37%), Ambundo (25%), Bakongo (13%)
- Línguas nacionais: Umbundu, Kimbundu, Kikongo
- Taxa de urbanização: ~67% (Luanda ~8 milhões hab.)
- Densidade: ~27 hab./km²

**II. ACTIVIDADES ECONÓMICAS**

- Agricultura: café, sisal, algodão, mandioca, milho
- Pecuária: bovinos (sul), caprinos, ovinos
- Petróleo: principal produto de exportação (>90%)
- Diamantes: Lunda Norte e Lunda Sul
- Indústria: transformadora, têxtil, alimentar
- Pescas: atum, cavala, lagosta (litoral)

**III. URBANIZAÇÃO**

- Luanda: capital e maior cidade
- Outras cidades: Benguela, Lobito, Huambo, Lubango
- Problemas urbanos: habitação precária, saneamento, mobilidade

**IV. REDE DE TRANSPORTES**

- Ferrovias: Caminho-de-Ferro de Benguela (CFB), CF Luanda, CF Moçâmedes
- Estradas: ligação Luanda-Lubango, Luanda-Malanje
- Portos: Luanda, Lobito, Namibe, Soyo
- Aeroportos: Luanda (Internacional 4 de Fevereiro), Benguela, Lubango
`.trim()
  },
  {
    id: 'med-geografia-cap-04', numero: 4,
    titulo: 'Cartografia e Leitura de Mapas',
    duracao: '25 min',
    conteudo: `
**Cartografia e Leitura de Mapas**

**I. CONCEITOS FUNDAMENTAIS**

- Mapa: representação gráfica do espaço geográfico
- Escala: relação entre distância real e representada
  - Numérica (1:100.000) e gráfica (escala linear)
  - Grande escala (pormenor) / Pequena escala (visão geral)
- Projecções cartográficas: cilíndrica (Mercator), cónica, azimutal
- Coordenadas geográficas: latitude e longitude

**II. ELEMENTOS DO MAPA**

- Título, legenda, escala, orientação (rosa-dos-ventos)
- Curvas de nível (altimetria)
- Hidrografia, vegetação, relevo
- Limites administrativos, toponímia

**III. TIPOS DE MAPAS**

- Físicos: relevo, hidrografia, clima
- Políticos: divisão administrativa
- Temáticos: população, economia, recursos
- Topográficos: pormenor do terreno

**IV. ENSINO DA CARTOGRAFIA**

- Actividades de orientação (sol, bússola)
- Construção de mapas da sala, escola, bairro
- Leitura de mapas de Angola
- Utilização de SIG (Sistemas de Informação Geográfica)
`.trim()
  },
  {
    id: 'med-geografia-cap-05', numero: 5,
    titulo: 'Conteúdos Programáticos e Avaliação em Geografia',
    duracao: '20 min',
    conteudo: `
**Conteúdos e Avaliação em Geografia**

**I. CONTEÚDOS POR NÍVEL DE ENSINO**

**Ensino Primário (Estudo do Meio):**
- O bairro, a aldeia, a cidade
- Orientação e pontos cardeais
- O tempo e o clima
- Recursos naturais locais

**I Ciclo do Secundário (7ª-9ª):**
- Geografia de Angola (física, humana, económica)
- Cartografia básica
- População e povoamento
- Actividades económicas

**II Ciclo do Secundário (10ª-12ª):**
- Geografia mundial
- Globalização e desenvolvimento
- Problemas ambientais globais
- Geopolítica e conflitos

**II. INSTRUMENTOS DE AVALIAÇÃO**

- Testes com mapas e gráficos
- Trabalhos de pesquisa
- Relatórios de saídas de campo
- Elaboração de mapas temáticos
- Apresentações orais

**III. CRITÉRIOS ESPECÍFICOS**

- Leitura e interpretação cartográfica
- Localização geográfica
- Análise de relações sociedade-natureza
- Utilização correcta de conceitos geográficos
`.trim()
  },
];

const medGeografiaQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-geografia-q-01',
    pergunta: 'O ponto mais alto de Angola (2620m) localiza-se na:',
    opcoes: [
      { id: 'a', texto: 'Serra da Chela' },
      { id: 'b', texto: 'Serra do Moco' },
      { id: 'c', texto: 'Deserto do Namibe' },
      { id: 'd', texto: 'Planalto Central' },
    ],
    correta: 'b',
    explicacao: 'O Monte Moco, na província do Huambo, é o ponto mais alto de Angola com 2620m.',
  },
  {
    id: 'med-geografia-q-02',
    pergunta: 'O maior grupo etnolinguístico de Angola é:',
    opcoes: [
      { id: 'a', texto: 'Ambundo' },
      { id: 'b', texto: 'Bakongo' },
      { id: 'c', texto: 'Ovimbundo' },
      { id: 'd', texto: 'Lunda-Chokwe' },
    ],
    correta: 'c',
    explicacao: 'Os Ovimbundo representam cerca de 37% da população angolana, sendo o maior grupo etnolinguístico.',
  },
  {
    id: 'med-geografia-q-03',
    pergunta: 'A escala 1:100.000 significa que 1cm no mapa corresponde a:',
    opcoes: [
      { id: 'a', texto: '100 metros' },
      { id: 'b', texto: '1 km' },
      { id: 'c', texto: '10 km' },
      { id: 'd', texto: '100 km' },
    ],
    correta: 'b',
    explicacao: '1:100.000 = 1cm no mapa representa 100.000cm = 1.000m = 1km na realidade.',
  },
  {
    id: 'med-geografia-q-04',
    pergunta: 'O clima semi-árido em Angola caracteriza a região:',
    opcoes: [
      { id: 'a', texto: 'Norte (Cabinda)' },
      { id: 'b', texto: 'Centro (Huambo)' },
      { id: 'c', texto: 'Sul (Namibe, Cunene)' },
      { id: 'd', texto: 'Litoral norte (Luanda)' },
    ],
    correta: 'c',
    explicacao: 'O sul de Angola (Namibe, Cunene, Cuando Cubango) apresenta clima semi-árido, com precipitação inferior a 300mm/ano.',
  },
  {
    id: 'med-geografia-q-05',
    pergunta: 'A projecção cartográfica de Mercator é do tipo:',
    opcoes: [
      { id: 'a', texto: 'Cónica' },
      { id: 'b', texto: 'Cilíndrica' },
      { id: 'c', texto: 'Azimutal' },
      { id: 'd', texto: 'Plana' },
    ],
    correta: 'b',
    explicacao: 'A projecção de Mercator é cilíndrica, conforme a superfície da Terra é projectada num cilindro.',
  },
];

const medGeografiaGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-geografia-gap-01',
    subject: 'Cartografia',
    topicName: 'Escalas e Projecções Cartográficas',
    accuracy: 32,
    totalQuestions: 18,
    correctAnswers: 6,
    errorReason: 'Dificuldade em calcular distâncias reais a partir de escalas e em distinguir tipos de projecções.',
    recommendedAction: 'Praticar exercícios de cálculo de escalas e criar mapa conceptual das projecções cartográficas.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-geografia-drill-01',
        question: 'Num mapa 1:500.000, a distância entre duas cidades é de 8cm. Qual a distância real?',
        options: ['40km', '50km', '400km', '4km'],
        correctIndex: 0,
        explanation: '8cm × 500.000 = 4.000.000cm = 40.000m = 40km.',
      },
    ],
  },
  {
    id: 'med-geografia-gap-02',
    subject: 'Geografia de Angola',
    topicName: 'Distribuição Populacional e Urbanização',
    accuracy: 42,
    totalQuestions: 16,
    correctAnswers: 7,
    errorReason: 'Confusão sobre a distribuição da população angolana e os factores que a influenciam.',
    recommendedAction: 'Criar mapa de densidade populacional de Angola com os principais factores explicativos.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'med-geografia-drill-02',
        question: 'A maior concentração populacional em Angola encontra-se:',
        options: ['No interior (Huambo)', 'No litoral (Luanda/Benguela)', 'No sul (Namibe)', 'No leste (Moxico)'],
        correctIndex: 1,
        explanation: 'O litoral, especialmente Luanda e Benguela, concentra a maior parte da população angolana.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 11.7. MED - PROFESSOR DE FÍSICA E QUÍMICA
// ──────────────────────────────────────────────────────────────

const medFisicaQuimicaChapters: SubCareerChapter[] = [
  {
    id: 'med-fq-cap-01', numero: 1,
    titulo: 'Didática das Ciências Físico-Químicas',
    duracao: '30 min',
    conteudo: `
**Didática da Física e Química**

**I. FUNDAMENTOS DO ENSINO DAS CIÊNCIAS FÍSICO-QUÍMICAS**

O ensino da Física e Química visa:
- Compreensão dos fenómenos naturais
- Desenvolvimento do método científico
- Aplicação a situações do quotidiano
- Preparação para carreiras científicas e tecnológicas

**II. METODOLOGIAS ESPECÍFICAS**

- Aprendizagem baseada na investigação (inquiry)
- Demonstrações experimentais
- Trabalho laboratorial (verificação e descoberta)
- Resolução de problemas (exercícios e problemas reais)
- Modelação e simulação computacional
- História da ciência como contexto

**III. LABORATÓRIO ESCOLAR**

- Importância do trabalho prático
- Segurança no laboratório
- Material básico e equipamento
- Registo e tratamento de dados
- Elaboração de relatórios científicos
`.trim()
  },
  {
    id: 'med-fq-cap-02', numero: 2,
    titulo: 'Conteúdos de Física — Mecânica',
    duracao: '30 min',
    conteudo: `
**Conteúdos de Física: Mecânica**

**I. CINEMÁTICA**

- Posição, deslocamento, distância percorrida
- Velocidade média e instantânea
- Aceleração
- Movimento rectilíneo uniforme (MRU): v = Δs/Δt
- Movimento rectilíneo uniformemente variado (MRUV): v = v₀ + at

**II. DINÂMICA**

- Leis de Newton:
  - 1ª Lei (Inércia): corpo em repouso ou MRU
  - 2ª Lei: F = m·a
  - 3ª Lei (Acção-Reacção): pares de forças
- Forças: peso (P = mg), normal, atrito, tensão

**III. TRABALHO E ENERGIA**

- Trabalho: W = F·d·cosθ
- Energia cinética: Ec = ½mv²
- Energia potencial gravítica: Ep = mgh
- Conservação da energia mecânica

**IV. CONTEÚDOS NO CURRÍCULO ANGOLANO**

- Primário: movimento, velocidade (conceitos básicos)
- I Ciclo: forças, leis de Newton, trabalho
- II Ciclo: energia, potência, quantidades de movimento
`.trim()
  },
  {
    id: 'med-fq-cap-03', numero: 3,
    titulo: 'Conteúdos de Física — Termodinâmica e Eletricidade',
    duracao: '30 min',
    conteudo: `
**Termodinâmica e Eletricidade**

**I. TERMODINÂMICA**

- Temperatura e calor (conceitos)
- Escalas termométricas: Celsius, Kelvin, Fahrenheit
- Capacidade térmica mássica (calor específico)
- Condução, convecção e radiação
- 1ª Lei da Termodinâmica: ΔU = Q - W
- 2ª Lei: entropia e irreversibilidade

**II. ELECTRICIDADE**

- Carga eléctrica e corrente
- Tensão, resistência e lei de Ohm: V = R·I
- Circuitos em série e paralelo
- Potência eléctrica: P = VI
- Riscos eléctricos e segurança

**III. CONTEÚDOS NO CURRÍCULO**

- Primário: calor e temperatura (noções básicas)
- I Ciclo: termómetros, circuitos simples
- II Ciclo: leis da termodinâmica, electromagnetismo
`.trim()
  },
  {
    id: 'med-fq-cap-04', numero: 4,
    titulo: 'Conteúdos de Química — Geral e Inorgânica',
    duracao: '30 min',
    conteudo: `
**Química Geral e Inorgânica**

**I. ESTRUTURA ATÓMICA**

- Átomo: núcleo (protões, neutrões) e electrosfera
- Número atómico (Z) e número de massa (A)
- Isótopos
- Distribuição electrónica (níveis e subníveis)

**II. TABELA PERIÓDICA**

- Organização: períodos e grupos
- Propriedades periódicas: raio atómico, energia de ionização, electronegatividade
- Metais, ametais e semimetais

**III. LIGAÇÕES QUÍMICAS**

- Ligação iónica: metal + ametal
- Ligação covalente: ametal + ametal
- Ligação metálica

**IV. REACÇÕES QUÍMICAS**

- Equações químicas e acerto
- Tipos: síntese, decomposição, combustão, precipitação
- Estequiometria: mol, massa molar, rendimento

**V. CONTEÚDOS NO CURRÍCULO ANGOLANO**

- I Ciclo: átomos, moléculas, tabela periódica
- II Ciclo: ligações, reacções, estequiometria
`.trim()
  },
  {
    id: 'med-fq-cap-05', numero: 5,
    titulo: 'Trabalho Laboratorial e Segurança em Física e Química',
    duracao: '25 min',
    conteudo: `
**Trabalho Laboratorial e Segurança**

**I. SEGURANÇA NO LABORATÓRIO**

- EPI obrigatório: bata, óculos, luvas
- Identificação de produtos (rótulos GHS)
- Material de vidro: manuseamento e limpeza
- Descarte de resíduos
- Kit de primeiros socorros

**II. EXPERIÊNCIAS DE FÍSICA**

- Experiências de mecânica: plano inclinado, pêndulo
- Experiências de electricidade: circuitos, lei de Ohm
- Experiências de termodinâmica: calor específico

**III. EXPERIÊNCIAS DE QUÍMICA**

- Técnicas: filtração, destilação, decantação
- Indicadores ácido-base
- Reacções de precipitação e mudança de cor
- Ensaios de chama

**IV. MATERIAL DE LABORATÓRIO**

- Básico: tubos de ensaio, gobelés, balões, provetas
- Medição: balança, termómetro, pipeta, bureta
- Aquecimento: bico de Bunsen, placa de aquecimento
`.trim()
  },
];

const medFisicaQuimicaQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'med-fq-q-01',
    pergunta: 'A 2ª Lei de Newton é expressa por:',
    opcoes: [
      { id: 'a', texto: 'F = mv' },
      { id: 'b', texto: 'F = ma' },
      { id: 'c', texto: 'F = mg' },
      { id: 'd', texto: 'F = m/v' },
    ],
    correta: 'b',
    explicacao: 'A 2ª Lei de Newton estabelece F = m·a (força = massa × aceleração).',
  },
  {
    id: 'med-fq-q-02',
    pergunta: 'O número atómico (Z) de um elemento representa:',
    opcoes: [
      { id: 'a', texto: 'O número de neutrões no núcleo' },
      { id: 'b', texto: 'A soma de protões e neutrões' },
      { id: 'c', texto: 'O número de protões no núcleo' },
      { id: 'd', texto: 'A massa atómica do elemento' },
    ],
    correta: 'c',
    explicacao: 'O número atómico (Z) representa o número de protões no núcleo de um átomo.',
  },
  {
    id: 'med-fq-q-03',
    pergunta: 'Na lei de Ohm, a resistência eléctrica é expressa em:',
    opcoes: [
      { id: 'a', texto: 'Volts (V)' },
      { id: 'b', texto: 'Amperes (A)' },
      { id: 'c', texto: 'Ohms (Ω)' },
      { id: 'd', texto: 'Watts (W)' },
    ],
    correta: 'c',
    explicacao: 'A resistência eléctrica mede-se em Ohms (Ω), conforme a lei de Ohm: V = R·I.',
  },
  {
    id: 'med-fq-q-04',
    pergunta: 'A energia cinética de um corpo de massa 2kg a 10m/s é:',
    opcoes: [
      { id: 'a', texto: '10 J' },
      { id: 'b', texto: '100 J' },
      { id: 'c', texto: '50 J' },
      { id: 'd', texto: '200 J' },
    ],
    correta: 'b',
    explicacao: 'Ec = ½mv² = ½ × 2 × 10² = ½ × 2 × 100 = 100 Joules.',
  },
  {
    id: 'med-fq-q-05',
    pergunta: 'Uma ligação iónica ocorre tipicamente entre:',
    opcoes: [
      { id: 'a', texto: 'Dois ametais' },
      { id: 'b', texto: 'Um metal e um ametal' },
      { id: 'c', texto: 'Dois metais' },
      { id: 'd', texto: 'Átomos de hidrogénio' },
    ],
    correta: 'b',
    explicacao: 'A ligação iónica ocorre entre um metal (que perde electrões) e um ametal (que ganha electrões).',
  },
];

const medFisicaQuimicaGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'med-fq-gap-01',
    subject: 'Física — Mecânica',
    topicName: 'Leis de Newton e Aplicações',
    accuracy: 30,
    totalQuestions: 20,
    correctAnswers: 6,
    errorReason: 'Dificuldade em aplicar as três leis de Newton a situações concretas e em calcular forças resultantes.',
    recommendedAction: 'Praticar 15 exercícios progressivos das leis de Newton, do básico ao aplicado.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-fq-drill-01',
        question: 'Um corpo de 5kg é acelerado a 4m/s². A força resultante é:',
        options: ['9N', '20N', '1,25N', '0,8N'],
        correctIndex: 1,
        explanation: 'F = m·a = 5 × 4 = 20 Newtons.',
      },
    ],
  },
  {
    id: 'med-fq-gap-02',
    subject: 'Química — Reacções Químicas',
    topicName: 'Acerto de Equações e Estequiometria',
    accuracy: 35,
    totalQuestions: 18,
    correctAnswers: 6,
    errorReason: 'Erros no acerto de equações químicas e no cálculo estequiométrico de reagentes e produtos.',
    recommendedAction: 'Praticar acerto de 20 equações químicas de diferentes tipos e exercícios de estequiometria.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-fq-drill-02',
        question: 'Na equação H₂ + O₂ → H₂O, o coeficiente correcto para H₂ é:',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        explanation: 'H₂ + O₂ → 2H₂O. Acertando: 2H₂ + O₂ → 2H₂O, coeficiente do H₂ é 2.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// EXPORTAÇÃO DOS DADOS MED
// ──────────────────────────────────────────────────────────────

export const medSubCareers: Record<string, SubCareerData> = {
  'primario': {
    chapters: medPrimarioChapters,
    quizzes: medPrimarioQuizzes,
    knowledgeGaps: medPrimarioGaps,
  },
  'sec-1': {
    chapters: medSecundarioChapters,
    quizzes: medSecundarioQuizzes,
    knowledgeGaps: medSecundarioGaps,
  },
  'sec-2': {
    chapters: medSecundarioChapters,
    quizzes: medSecundarioQuizzes,
    knowledgeGaps: medSecundarioGaps,
  },
  'matematica': {
    chapters: medMatematicaChapters,
    quizzes: medMatematicaQuizzes,
    knowledgeGaps: medMatematicaGaps,
  },
  'portugues': {
    chapters: medPortuguesChapters,
    quizzes: medPortuguesQuizzes,
    knowledgeGaps: medPortuguesGaps,
  },
  'ciencias': {
    chapters: medCienciasChapters,
    quizzes: medCienciasQuizzes,
    knowledgeGaps: medCienciasGaps,
  },
};

// ──────────────────────────────────────────────────────────────
// 12. MININT - POLÍCIA NACIONAL (PN)
// ──────────────────────────────────────────────────────────────

const minintPNChapters: SubCareerChapter[] = [
  {
    id: 'minint-pn-cap-01', numero: 1,
    titulo: 'Lei sobre o Regime Jurídico da Polícia Nacional',
    duracao: '30 min',
    conteudo: `
**Regime Jurídico da Polícia Nacional de Angola**

**I. NATUREZA E MISSÃO DA PNA**

A Polícia Nacional é uma instituição do Estado, uniformizada e armada, de natureza permanente, organizada com base na hierarquia e disciplina, subordinada ao Ministério do Interior.

**Missão:** Garantir a segurança interna, a ordem pública e a tranquilidade dos cidadãos, no respeito pela lei.

**II. PRINCÍPIOS DA ACTIVIDADE POLICIAL**

- Legalidade: actuação com base na lei
- Proporcionalidade: meios adequados ao fim
- Imparcialidade: tratamento igualitário
- Transparência: prestação de contas
- Respeito pelos direitos humanos

**III. ESTRUTURA ORGÂNICA**

- Comando-Geral da PNA (órgão superior)
- Direcções e unidades centrais (por exemplo, Ordem Pública e Trânsito); a investigação criminal especializada cabe ao SIC, órgão autónomo do MININT
- Comandos Provinciais

**IV. DEVERES DOS AGENTES DA PNA**

- Cumprir a Constituição e as leis
- Obedecer às ordens legítimas dos superiores
- Proteger a vida e a integridade física dos cidadãos
- Actuar com moderação e proporcionalidade
- Manter sigilo profissional
`.trim()
  },
  {
    id: 'minint-pn-cap-02', numero: 2,
    titulo: 'Ordem Pública e Segurança Cidadã',
    duracao: '25 min',
    conteudo: `
**Ordem Pública e Segurança Cidadã**

**I. CONCEITO DE ORDEM PÚBLICA**

Conjunto de condições de segurança, tranquilidade e salubridade necessárias ao bem-estar da comunidade.

**II. MEIOS DE POLICIAMENTO**

- Policiamento ostensivo (preventivo)
- Policiamento de proximidade
- Policiamento de choque (distúrbios)
- Patrulhamento motorizado e apeado

**III. GESTÃO DE CONFLITOS E DISTÚRBIOS**

- Negociação e diálogo como primeira linha
- Uso progressivo da força
- Princípio da proporcionalidade
- Protecção de pessoas e bens
- Registo documental das ocorrências

**IV. DIREITOS HUMANOS NA ACTIVIDADE POLICIAL**

- Proibição de tortura e maus-tratos
- Direito à integridade física e moral
- Direito à liberdade e segurança
- Garantias dos detidos (Art. 63.º CRA)
- Assistência judiciária e contacto com familiar
`.trim()
  },
  {
    id: 'minint-pn-cap-03', numero: 3,
    titulo: 'Direitos Humanos na Atividade Policial',
    duracao: '25 min',
    conteudo: `
**Direitos Humanos na Acção Policial**

**I. PRINCÍPIOS FUNDAMENTAIS**

A Declaração Universal dos Direitos Humanos e a Constituição Angolana estabelecem:
- Dignidade da pessoa humana como valor supremo
- Igualdade perante a lei
- Proibição de discriminação

**II. REGRAS DE CONDUTA PARA AGENTES POLICIAIS (ONU)**

1. Servir a comunidade e proteger todas as pessoas
2. Respeitar e proteger a dignidade humana
3. Usar a força apenas quando estritamente necessário
4. Manter confidencialidade das informações
5. Proibir actos de corrupção

**III. DETENÇÃO E TRATAMENTO DE DETIDOS**

- Informar o detido dos seus direitos (Art. 64.º CRA)
- Comunicação da detenção à família e advogado
- Apresentação ao juiz no prazo legal (48h)
- Condições dignas de detenção
- Proibição de tortura e tratamento degradante

**IV. CÓDIGO DE CONDUTA PARA AGENTES**

- Integridade e honestidade
- Responsabilidade profissional
- Transparência nas acções
- Relacionamento respeitoso com a comunidade
`.trim()
  },
  {
    id: 'minint-pn-cap-04', numero: 4,
    titulo: 'Regime Disciplinar das Forças de Segurança',
    duracao: '25 min',
    conteudo: `
**Regime Disciplinar das Forças de Segurança**

**I. INFRAÇÕES DISCIPLINARES**

É infracção disciplinar o facto culposo que viola os deveres do efectivo (obediência, zelo, assiduidade, sigilo, correcção, isenção). A Polícia Nacional tem um regulamento disciplinar próprio: a lista de sanções, os prazos de prescrição e as entidades competentes devem ser estudados nesse diploma.

**II. SANÇÕES DISCIPLINARES**

As sanções vão das correctivas, como a repreensão, às expulsivas, que fazem cessar o vínculo. A escolha da sanção obedece ao princípio da proporcionalidade e pondera as circunstâncias atenuantes e agravantes, como a reincidência.

**III. PROCEDIMENTO DISCIPLINAR**

Respeito pelos princípios do contraditório e ampla defesa:
- Notificação ao arguido
- Prazo para apresentação de defesa
- Produção de prova
- Decisão fundamentada
- Recurso hierárquico
`.trim()
  },
  {
    id: 'minint-pn-cap-05', numero: 5,
    titulo: 'Noções de Direito Penal Aplicado à Actividade Policial',
    duracao: '30 min',
    conteudo: `
**Noções de Direito Penal para a Actividade Policial**

**I. PRINCÍPIOS GERAIS DO DIREITO PENAL**

- Legalidade: nullum crimen sine lege
- Culpabilidade: não há pena sem culpa
- Tipicidade: o facto deve corresponder a um tipo legal
- Proporcionalidade: pena adequada à gravidade

**II. CRIMES CONTRA PESSOAS**

- Homicídio: doloso ou negligente
- Ofensas à integridade física
- Crime de violência doméstica
- Sequestro e tomada de reféns

**III. CRIMES CONTRA O PATRIMÓNIO**

- Furto: subtracção ilegítima de coisa móvel alheia
- Roubo: subtracção com violência ou ameaça contra a pessoa
- Dano
- Burla

**IV. CRIMES CONTRA A ADMINISTRAÇÃO PÚBLICA**

- Corrupção passiva
- Peculato
- Abuso de poder

Os crimes referidos estão previstos no Código Penal angolano (Lei n.º 38/20, de 11 de Novembro). Confirme sempre a numeração dos artigos no texto oficial do Código.
`.trim()
  },
];

const minintPNQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minint-pn-q-01',
    pergunta: 'A Polícia Nacional de Angola está subordinada a qual ministério?',
    opcoes: [
      { id: 'a', texto: 'Ministério da Defesa Nacional' },
      { id: 'b', texto: 'Ministério do Interior' },
      { id: 'c', texto: 'Ministério da Justiça' },
      { id: 'd', texto: 'Ministério da Administração do Território' },
    ],
    correta: 'b',
    explicacao: 'A Polícia Nacional está subordinada ao Ministério do Interior, conforme a sua Lei Orgânica.',
  },
  {
    id: 'minint-pn-q-02',
    pergunta: 'No procedimento disciplinar, a sanção só pode ser aplicada:',
    opcoes: [
      { id: 'a', texto: 'Por decisão verbal de qualquer superior' },
      { id: 'b', texto: 'Sem ouvir o arguido, se a falta for evidente' },
      { id: 'c', texto: 'Depois de garantida a audiência e defesa do arguido, por decisão fundamentada' },
      { id: 'd', texto: 'Por votação dos colegas da unidade' },
    ],
    correta: 'c',
    explicacao: 'O contraditório (audiência e defesa) e a fundamentação da decisão são garantias essenciais do procedimento disciplinar.',
  },
  {
    id: 'minint-pn-q-03',
    pergunta: 'O princípio da actividade policial que exige meios adequados ao objectivo é:',
    opcoes: [
      { id: 'a', texto: 'Legalidade' },
      { id: 'b', texto: 'Proporcionalidade' },
      { id: 'c', texto: 'Imparcialidade' },
      { id: 'd', texto: 'Transparência' },
    ],
    correta: 'b',
    explicacao: 'A proporcionalidade exige que os meios usados sejam adequados e necessários ao fim pretendido.',
  },
  {
    id: 'minint-pn-q-04',
    pergunta: 'O prazo máximo para apresentação de um detido ao juiz em Angola é:',
    opcoes: [
      { id: 'a', texto: '24 horas' },
      { id: 'b', texto: '48 horas' },
      { id: 'c', texto: '72 horas' },
      { id: 'd', texto: '5 dias' },
    ],
    correta: 'b',
    explicacao: 'O detido deve ser apresentado ao juiz no prazo máximo de 48 horas (Art. 64.º CRA).',
  },
  {
    id: 'minint-pn-q-05',
    pergunta: 'A subtracção ilegítima de coisa alheia móvel com violência configura:',
    opcoes: [
      { id: 'a', texto: 'Furto' },
      { id: 'b', texto: 'Roubo' },
      { id: 'c', texto: 'Dano' },
      { id: 'd', texto: 'Burla' },
    ],
    correta: 'b',
    explicacao: 'Roubo é a subtracção de coisa alheia com violência, ameaça ou após torná-la indefesa.',
  },
];

const minintPNGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minint-pn-gap-01',
    subject: 'Direitos Humanos',
    topicName: 'Garantias dos Detidos e Uso da Força',
    accuracy: 33,
    totalQuestions: 22,
    correctAnswers: 7,
    errorReason: 'Confusão sobre os limites do uso da força e as garantias processuais dos detidos.',
    recommendedAction: 'Estudar o Art. 63.º-64.º da CRA e as regras mínimas da ONU para tratamento de detidos.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-pn-drill-01',
        question: 'O uso da força por agentes policiais deve respeitar qual princípio?',
        options: ['Da oportunidade', 'Da proporcionalidade', 'Da celeridade', 'Da publicidade'],
        correctIndex: 1,
        explanation: 'O uso da força deve respeitar o princípio da proporcionalidade: força mínima necessária para o fim pretendido.',
      },
    ],
  },
  {
    id: 'minint-pn-gap-02',
    subject: 'Direito Penal',
    topicName: 'Crimes contra a Administração Pública',
    accuracy: 45,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Dificuldade em distinguir os crimes de peculato, corrupção e prevaricação.',
    recommendedAction: 'Criar quadro comparativo dos crimes contra a Administração Pública com elementos de cada tipo.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 4 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minint-pn-drill-02',
        question: 'O crime cometido por funcionário que se apropria de dinheiro público que lhe foi confiado é:',
        options: ['Corrupção', 'Peculato', 'Prevaricação', 'Abuso de poder'],
        correctIndex: 1,
        explanation: 'Peculato é a apropriação pelo funcionário de dinheiro ou coisa móvel pública que lhe foi confiada.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 13. MININT - SIC (Serviço de Investigação Criminal)
// ──────────────────────────────────────────────────────────────

const minintSICChapters: SubCareerChapter[] = [
  {
    id: 'minint-sic-cap-01', numero: 1,
    titulo: 'Noções de Direito Penal Angolano',
    duracao: '30 min',
    conteudo: `
**Direito Penal Angolano para Investigação Criminal**

**I. PRINCÍPIOS ESTRUTURANTES**

- Legalidade: nullum crimen, nulla poena sine lege
- Culpabilidade: o agente deve agir com dolo ou negligência
- Tipicidade: o facto deve corresponder a um tipo legal de crime
- Irretroactividade da lei penal (excepto se mais favorável)

**II. TEORIA GERAL DA INFRAÇÃO PENAL**

Elementos do crime:
- Tipicidade: adequação ao tipo legal
- Ilicitude: conduta contrária à ordem jurídica
- Culpabilidade: censurabilidade da conduta

**III. FORMAS DE CRIME**

- Crime consumado: todos os elementos do tipo se verificam
- Crime tentado: início de execução sem consumação
- Autoria e cumplicidade
- Concurso de crimes: real, ideal, aparente

**IV. CAUSAS DE EXCLUSÃO DE ILICITUDE**

- Legítima defesa
- Estado de necessidade
- Exercício de um direito
- Cumprimento de um dever legal
`.trim()
  },
  {
    id: 'minint-sic-cap-02', numero: 2,
    titulo: 'Processo Penal Angolano',
    duracao: '30 min',
    conteudo: `
**Processo Penal em Angola**

**I. FASES DO PROCESSO PENAL**

1. Instrução preparatória: investigação dirigida pelo Ministério Público, coadjuvado pelos órgãos de polícia criminal, como o SIC
2. Instrução contraditória: fase facultativa, conduzida pelo juiz de garantias, a requerimento do arguido ou do assistente, para comprovar judicialmente a decisão de acusar ou não acusar
3. Julgamento: fase de produção de prova e decisão
4. Recurso: impugnação da decisão

O processo penal é regulado pelo Código de Processo Penal angolano (Lei n.º 39/20, de 11 de Novembro).

**II. MEIOS DE OBTENÇÃO DE PROVA**

- Exame e revistas (corporais, domiciliárias)
- Apreensão de objectos
- Escutas telefónicas (autorização judicial)
- Interrogatório de suspeitos
- Acareação
- Reconstituição do facto
- Prova pericial

**III. DIREITOS DO ARGUIDO**

- Direito ao silêncio
- Direito a não se auto-incriminar
- Assistência de advogado (obrigatória em certos casos)
- Conhecimento dos factos que lhe são imputados
- Presunção de inocência

**IV. MEDIDAS DE COAÇÃO**

- Termo de identidade e residência
- Caução
- Obrigação de permanência na habitação
- Prisão preventiva (último recurso)
`.trim()
  },
  {
    id: 'minint-sic-cap-03', numero: 3,
    titulo: 'Criminologia e Comportamento Criminal',
    duracao: '25 min',
    conteudo: `
**Criminologia para Investigação**

**I. CONCEITOS FUNDAMENTAIS**

- Crime: fenómeno social e individual
- Criminoso: pessoa que pratica o crime
- Vítima: sujeito passivo do crime
- Controlo social: mecanismos de prevenção

**II. TEORIAS CRIMINOLÓGICAS**

- Teoria clássica (Beccaria): crime como escolha racional
- Teoria positivista (Lombroso): factores biológicos
- Teoria da anomia (Durkheim, Merton): disfunção social
- Teoria da associação diferencial (Sutherland): aprendizagem social
- Teoria do etiquetamento (Becker): reacção social

**III. PERFIL CRIMINAL (CRIMINAL PROFILING)**

- Análise do local do crime
- Modus operandi e assinatura
- Características da vítima
- Motivação do agressor

**IV. PREVENÇÃO CRIMINAL**

- Prevenção primária: dirigida à população geral
- Prevenção secundária: grupos de risco
- Prevenção terciária: reincidência
`.trim()
  },
  {
    id: 'minint-sic-cap-04', numero: 4,
    titulo: 'Preservação do Local do Crime',
    duracao: '25 min',
    conteudo: `
**Preservação do Local do Crime**

**I. IMPORTÂNCIA DA PRESERVAÇÃO**

O local do crime é a fonte mais rica de vestígios materiais. Uma preservação inadequada pode comprometer toda a investigação.

**II. PROCEDIMENTOS INICIAIS**

- Isolamento imediato da área
- Identificação e afastamento de curiosos
- Definição do perímetro de segurança
- Estabelecimento de via de acesso único
- Protecção de vestígios contra intempéries

**III. TÉCNICAS DE PRESERVAÇÃO**

- Barreiras físicas (fita de isolamento)
- Registo fotográfico inicial
- Croquis do local
- Cadeia de custódia dos vestígios
- Registo de todas as pessoas que acedem ao local

**IV. VESTÍGIOS NO LOCAL DO CRIME**

- Biológicos: sangue, saliva, esperma, cabelos
- Físicos: impressões digitais, pegadas, fibras
- Instrumentos: armas, ferramentas
- Documentos: escritos, impressos
- Digitais: dispositivos electrónicos
`.trim()
  },
  {
    id: 'minint-sic-cap-05', numero: 5,
    titulo: 'Prova Pericial e Medicina Legal',
    duracao: '25 min',
    conteudo: `
**Prova Pericial e Medicina Legal**

**I. TIPOS DE PERÍCIAS**

- Perícia de local e reconstituição
- Perícia de laboratório (análises)
- Perícia de informática forense
- Perícia contabilística e financeira
- Perícia grafotécnica (documentoscopia)

**II. MEDICINA LEGAL**

- Tanatologia: estudo da morte (causas, data, mecanismo)
- Traumatologia: estudo das lesões
- Sexologia forense: crimes sexuais
- Toxicologia forense: drogas e venenos
- Psiquiatria forense: imputabilidade

**III. CADEIA DE CUSTÓDIA**

Conjunto de procedimentos que garantem a integridade e autenticidade dos vestígios desde a colheita até à apresentação em tribunal.

**IV. VALOR PROBATÓRIO DA PERÍCIA**

A prova pericial é valorada livremente pelo juiz, mas tem especial relevância em crimes que deixam vestígios materiais.
`.trim()
  },
  {
    id: 'minint-sic-cap-06', numero: 6,
    titulo: 'Regulamento Orgânico e Competências do SIC',
    duracao: '35 min',
    conteudo: `
**Serviço de Investigação Criminal (SIC)**

**I. IDENTIFICAÇÃO E DIPLOMA FUNDAMENTAL**

O Serviço de Investigação Criminal (SIC) é um órgão executivo central do Ministério do Interior. Possui autonomia administrativa e de gestão orçamental, constitui o corpo superior de polícia criminal e judiciária e rege-se pelo seu Regulamento Orgânico e pela demais legislação aplicável.

A sua actividade de instrução processual está sujeita à fiscalização do Ministério Público, nos termos da lei.

O diploma fundamental é o **Decreto Presidencial n.º 179/17, de 9 de Agosto de 2017**, que aprova o Regulamento Orgânico do Serviço de Investigação Criminal, entra em vigor na data da sua publicação e revoga a legislação que o contrarie.

**II. COMPETÊNCIAS FUNDAMENTAIS**

Compete ao SIC, nos termos da lei:

- Investigar indícios de crimes e instruir processos-crime da sua competência;
- Controlar o potencial delituoso e actuar na prevenção e repressão da criminalidade;
- Garantir a protecção de pessoas e bens contra a criminalidade;
- Defender e salvaguardar os direitos dos cidadãos e o interesse público juridicamente tutelado;
- Garantir a salubridade pública, a concorrência económica, o respeito pelo ambiente e a protecção dos bens jurídicos colectivos;
- Promover meios, métodos e procedimentos eficazes de prevenção da criminalidade;
- Auxiliar as autoridades encarregues da administração da justiça, sem prejuízo da sua autonomia técnica e operacional;
- Assegurar que a acção contra a criminalidade produza efeitos de prevenção geral e especial;
- Operacionalizar serviços de piquete para atendimento de denúncias;
- Propor aos órgãos competentes diplomas legais relativos à sua actividade.

O SIC pode realizar, sempre nos termos da lei, detenções, revistas, buscas, apreensões, perícias e exames, além de executar a instrução preparatória dos processos-crime da sua competência.

**III. PREVENÇÃO CRIMINAL**

No âmbito da prevenção criminal, o SIC pode analisar as causas e consequências da criminalidade, propor medidas para a sua resolução, realizar revistas, buscas, apreensões e detenções nos termos da Lei Processual Penal, efectuar exames médico-legais e perícias criminalísticas, vigiar e fiscalizar determinados estabelecimentos e locais que possam favorecer a delinquência, bem como pessoas ou grupos habitualmente associados a comportamentos de risco ou perigo para a segurança pública.

**IV. INVESTIGAÇÃO E ACESSO À INFORMAÇÃO**

As atribuições do SIC em matéria de investigação e instrução processual incidem, nos termos da lei penal e processual penal, sobre os crimes da sua competência e sobre aqueles que não pertencem à competência de outros órgãos de polícia criminal. Não é rigoroso afirmar simplesmente que o SIC investiga apenas “crimes graves”.

Nos termos da Constituição, da lei e dos procedimentos aplicáveis, o SIC pode aceder a informações de interesse policial existentes em ficheiros analógicos, ficheiros digitais, outros sistemas de informação e instituições ou organismos nacionais sediados em Angola. Quando necessário, pode celebrar protocolos de cooperação.

**V. AUTORIDADES DE POLÍCIA CRIMINAL**

São autoridades de polícia criminal do SIC:

- Director-Geral;
- Directores-Gerais-Adjuntos;
- Directores dos Órgãos Executivos Centrais;
- Directores Provinciais;
- Chefes Municipais.

Estas autoridades podem, por iniciativa própria e nos termos da lei, ordenar determinados actos, incluindo perícias, exames, revistas, buscas, apreensões e detenções, conforme legalmente permitido.

**VI. COOPERAÇÃO E ESTRUTURA**

Entidades públicas e privadas, incluindo as que exercem funções de vigilância, protecção e segurança de pessoas, bens ou instalações, têm o dever especial de prestar cooperação e colaboração justificadamente solicitada pelo SIC. O SIC pode cooperar internacionalmente através da INTERPOL, de outras organizações internacionais de polícia e de acordos de cooperação bilateral.

O SIC compreende:

- **Órgãos Centrais de Direcção:** Director-Geral e Directores-Gerais-Adjuntos;
- **Órgãos de Apoio Consultivo:** Conselho Consultivo, Conselho de Quadros, Conselho Técnico e Conselho de Disciplina;
- **Serviços Executivos Centrais:** Laboratório Central de Criminalística, Direcção de Medicina Legal, Gabinete Nacional da INTERPOL, Direcção Central de Operações, Direcção de Combate aos Crimes Contra as Pessoas, Direcção de Combate aos Crimes Contra o Património, Direcção de Combate ao Crime Organizado, Direcção de Combate aos Crimes Financeiros e Fiscais, Direcção de Combate aos Crimes Económicos e Contra a Saúde Pública, Direcção de Combate ao Narcotráfico e Direcção de Inteligência Criminal.

O SIC é dirigido por um Director-Geral, coadjuvado por 2 Directores-Gerais-Adjuntos.

**VII. ORGANIZAÇÃO LOCAL E REGIMES ESPECIAIS**

A nível local, o SIC organiza-se em **SIC/Provincial** e **SIC/Municipal**. O SIC/Provincial é dirigido por um Director Provincial e possui dependência orgânica, administrativa e metodológica da Direcção-Geral do SIC e dependência funcional da Delegação Provincial do Ministério do Interior. O SIC/Municipal é chefiado por um Chefe Municipal.

O pessoal do SIC rege-se por um regime especial de carreiras aprovado pelo **Decreto Presidencial n.º 194/17**. O regime disciplinar do pessoal da carreira específica é regulado pelo **Decreto Presidencial n.º 183/17, de 10 de Agosto**.

A função de Investigação Criminal é incompatível, entre outras situações previstas no artigo 58.º do Regulamento, com o exercício de profissão ligada aos órgãos da administração da justiça, emprego remunerado noutras instituições salvo excepções legais e o exercício da profissão liberal de advogado ou solicitador.

**VIII. SÍMBOLOS DO SIC**

Os símbolos do SIC são o brasão, a bandeira, o estandarte e o selo branco ou a óleo.

**Lema oficial:** INTELIGÊNCIA – AUDÁCIA – LEALDADE
`.trim()
  },
];

const minintSICQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minint-sic-q-01',
    pergunta: 'A fase de investigação criminal dirigida pelo Ministério Público, com o apoio do SIC, é a:',
    opcoes: [
      { id: 'a', texto: 'Instrução contraditória' },
      { id: 'b', texto: 'Instrução preparatória' },
      { id: 'c', texto: 'Julgamento' },
      { id: 'd', texto: 'Recurso' },
    ],
    correta: 'b',
    explicacao: 'A instrução preparatória é a fase de investigação dirigida pelo Ministério Público, coadjuvado pelos órgãos de polícia criminal. A instrução contraditória é facultativa e tem natureza judicial.',
  },
  {
    id: 'minint-sic-q-02',
    pergunta: 'A primeira medida num local de crime é:',
    opcoes: [
      { id: 'a', texto: 'Recolher todos os objectos' },
      { id: 'b', texto: 'Isolar e preservar a área' },
      { id: 'c', texto: 'Interrogar testemunhas' },
      { id: 'd', texto: 'Fotografar sem autorização' },
    ],
    correta: 'b',
    explicacao: 'A primeira medida é isolar e preservar a área para garantir a integridade dos vestígios.',
  },
  {
    id: 'minint-sic-q-03',
    pergunta: 'O princípio nullum crimen sine lege significa:',
    opcoes: [
      { id: 'a', texto: 'Não há crime sem culpabilidade' },
      { id: 'b', texto: 'Não há crime sem lei' },
      { id: 'c', texto: 'Não há crime sem vítima' },
      { id: 'd', texto: 'Não há crime sem dolo' },
    ],
    correta: 'b',
    explicacao: 'Nullum crimen sine lege significa que não há crime sem lei anterior que o defina.',
  },
  {
    id: 'minint-sic-q-04',
    pergunta: 'Qual das seguintes NÃO é uma medida de coação no processo penal angolano?',
    opcoes: [
      { id: 'a', texto: 'Prisão preventiva' },
      { id: 'b', texto: 'Termo de identidade e residência' },
      { id: 'c', texto: 'Pena de morte provisória' },
      { id: 'd', texto: 'Caução' },
    ],
    correta: 'c',
    explicacao: 'A pena de morte não existe em Angola (abolição constitucional). Medidas de coação são TIR, caução, obrigação de permanência e prisão preventiva.',
  },
  {
    id: 'minint-sic-q-05',
    pergunta: 'A teoria criminológica que vê o crime como escolha racional é:',
    opcoes: [
      { id: 'a', texto: 'Teoria positivista' },
      { id: 'b', texto: 'Teoria clássica' },
      { id: 'c', texto: 'Teoria da anomia' },
      { id: 'd', texto: 'Teoria do etiquetamento' },
    ],
    correta: 'b',
    explicacao: 'A teoria clássica (Beccaria) vê o crime como uma escolha racional do indivíduo que pondera custos e benefícios.',
  },
  {
    id: 'minint-sic-q-06',
    pergunta: 'Qual diploma aprova o Regulamento Orgânico do Serviço de Investigação Criminal?',
    opcoes: [
      { id: 'a', texto: 'Decreto Presidencial n.º 179/17, de 9 de Agosto' },
      { id: 'b', texto: 'Decreto Presidencial n.º 183/17, de 10 de Agosto' },
      { id: 'c', texto: 'Decreto Presidencial n.º 194/17' },
      { id: 'd', texto: 'Lei n.º 3/10, de 29 de Março' },
    ],
    correta: 'a',
    explicacao: 'O Decreto Presidencial n.º 179/17, de 9 de Agosto de 2017, aprova o Regulamento Orgânico do SIC.',
  },
  {
    id: 'minint-sic-q-07',
    pergunta: 'Qual destas opções integra a estrutura do SIC como órgão de apoio consultivo?',
    opcoes: [
      { id: 'a', texto: 'Direcção de Inteligência Criminal' },
      { id: 'b', texto: 'Conselho Técnico' },
      { id: 'c', texto: 'Direcção de Medicina Legal' },
      { id: 'd', texto: 'Laboratório Central de Criminalística' },
    ],
    correta: 'b',
    explicacao: 'O Conselho Técnico é um órgão de apoio consultivo. As restantes opções são serviços executivos centrais.',
  },
  {
    id: 'minint-sic-q-08',
    pergunta: 'A nível local, o SIC organiza-se em:',
    opcoes: [
      { id: 'a', texto: 'SIC/Distrital e SIC/Comunal' },
      { id: 'b', texto: 'SIC/Provincial e SIC/Municipal' },
      { id: 'c', texto: 'Comando Provincial e Esquadra Municipal' },
      { id: 'd', texto: 'Direcção Regional e Posto Local' },
    ],
    correta: 'b',
    explicacao: 'O Regulamento Orgânico estabelece a organização local em SIC/Provincial e SIC/Municipal.',
  },
  {
    id: 'minint-sic-q-09',
    pergunta: 'Qual é o lema oficial do SIC?',
    opcoes: [
      { id: 'a', texto: 'Ordem – Disciplina – Justiça' },
      { id: 'b', texto: 'Honra – Pátria – Dever' },
      { id: 'c', texto: 'Inteligência – Audácia – Lealdade' },
      { id: 'd', texto: 'Verdade – Justiça – Segurança' },
    ],
    correta: 'c',
    explicacao: 'O lema oficial do Serviço de Investigação Criminal é: INTELIGÊNCIA – AUDÁCIA – LEALDADE.',
  },
];

const minintSICGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minint-sic-gap-01',
    subject: 'Processo Penal',
    topicName: 'Fases do Processo e Prazos',
    accuracy: 30,
    totalQuestions: 20,
    correctAnswers: 6,
    errorReason: 'Confusão entre as fases do processo penal (inquérito, instrução, julgamento) e os respectivos prazos.',
    recommendedAction: 'Elaborar cronograma do processo penal com fases, prazos e intervenientes.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-sic-drill-01',
        question: 'Quem dirige a instrução preparatória no processo penal angolano?',
        options: ['O juiz de julgamento', 'O Ministério Público', 'O director do SIC', 'O advogado do arguido'],
        correctIndex: 1,
        explanation: 'A instrução preparatória é dirigida pelo Ministério Público, que é coadjuvado pelos órgãos de polícia criminal, como o SIC, sob a sua direcção funcional.',
      },
    ],
  },
  {
    id: 'minint-sic-gap-02',
    subject: 'Local do Crime',
    topicName: 'Preservação e Cadeia de Custódia',
    accuracy: 42,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Desconhecimento dos procedimentos correctos de preservação e dos registos de cadeia de custódia.',
    recommendedAction: 'Praticar com simulação de preservação de local de crime e preenchimento de ficha de cadeia de custódia.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-sic-drill-02',
        question: 'A cadeia de custódia dos vestígios tem como objectivo:',
        options: [
          'Acelerar a investigação',
          'Garantir a integridade e autenticidade dos vestígios',
          'Reduzir custos processuais',
          'Identificar rapidamente o suspeito',
        ],
        correctIndex: 1,
        explanation: 'A cadeia de custódia garante que os vestígios não foram alterados, substituídos ou contaminados.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 14. MININT - SME (Serviço de Migração e Estrangeiros)
// ──────────────────────────────────────────────────────────────

const minintSMEChapters: SubCareerChapter[] = [
  {
    id: 'minint-sme-cap-01', numero: 1,
    titulo: 'Lei do Regime Jurídico de Estrangeiros em Angola',
    duracao: '30 min',
    conteudo: `
**Regime Jurídico de Estrangeiros em Angola**

**I. ENTRADA EM TERRITÓRIO NACIONAL**

Condições de entrada:
- Passaporte válido
- Visto adequado ao propósito da viagem
- Meios de subsistência
- Não constar de lista de impedimentos
- Apresentação na fronteira às autoridades migratórias

**II. TIPOS DE VISTO**

- Visto de Turismo: estadia até 30 dias
- Visto de Negócios: até 30 dias
- Visto de Trabalho: até 1 ano (renovável)
- Visto de Estudo: duração do curso
- Visto de Reunião Familiar: para familiares de residentes
- Visto de Trânsito: até 7 dias
- Visto de Residência: autorização de permanência prolongada

**III. RESIDÊNCIA EM ANGOLA**

A autorização de residência pode ser:
- Temporária: 1 ano (renovável)
- Permanente: após 5 anos de residência temporária

**Condições:** contrato de trabalho, meios de subsistência, alojamento, ausência de antecedentes criminais.

**IV. DIREITOS E DEVERES DOS ESTRANGEIROS**

**Direitos:** protecção consular, acesso à saúde e educação, exercício de actividade profissional, tutela judicial efectiva.

**Deveres:** cumprir as leis angolanas, respeitar a ordem pública, pagar impostos, renovar documentação.
`.trim()
  },
  {
    id: 'minint-sme-cap-02', numero: 2,
    titulo: 'Controlo de Fronteiras',
    duracao: '25 min',
    conteudo: `
**Controlo de Fronteiras em Angola**

**I. PONTOS DE FRONTEIRA**

- Fronteiras terrestres: 14 postos (Luvo, Santa Clara, Massabi, etc.)
- Fronteiras aéreas: aeroportos internacionais (Luanda, Benguela, Lubango)
- Fronteiras marítimas: portos (Luanda, Lobito, Namibe, Soyo)

**II. PROCEDIMENTOS DE CONTROLO**

- Verificação documental (passaporte, visto)
- Consulta a bases de dados (Interpol, SIC)
- Inspecção de bagagem e veículos
- Registo de entrada/saída no SIIF (Sistema de Informação Integrado de Fronteiras)

**III. RECUSA DE ENTRADA**

Motivos de recusa:
- Documentação incompleta ou falsa
- Antecedentes criminais
- Suspeita de imigração ilegal
- Perigo para a ordem pública
- Falta de meios de subsistência

**IV. COOPERAÇÃO INTERNACIONAL**

- Interpol: circulares vermelhas
- SADC: protocolo de facilitação de circulação
- Acordos bilaterais de readmissão
`.trim()
  },
  {
    id: 'minint-sme-cap-03', numero: 3,
    titulo: 'Crimes de Imigração Ilegal',
    duracao: '25 min',
    conteudo: `
**Crimes de Imigração Ilegal**

**I. IMIGRAÇÃO ILEGAL**

Constitui contra-ordenação ou crime:
- Entrada ou permanência não autorizada
- Permanência após expiração do visto
- Exercício de actividade profissional sem autorização
- Documentos falsos ou adulterados

**II. AUXÍLIO À IMIGRAÇÃO ILEGAL**

Crime punível com pena de prisão:
- Transporte de imigrantes ilegais
- Facilitação de entrada ou trânsito ilegal
- Falsificação de documentos
- Alojamento de imigrantes ilegais

**III. MEDIDAS DE COAÇÃO E PENAS**

- Multa (contra-ordenação)
- Expulsão do território nacional
- Interdição de reentrada (3-10 anos)
- Prisão (crime de auxílio à imigração ilegal)

**IV. PROCEDIMENTOS DE EXPULSÃO**

1. Identificação do cidadão estrangeiro em situação ilegal
2. Notificação para abandono voluntário (5-20 dias)
3. Expulsão coerciva (se não abandonar voluntariamente)
4. Interdição de reentrada
5. Registo no SIIF
`.trim()
  },
  {
    id: 'minint-sme-cap-04', numero: 4,
    titulo: 'Direito de Asilo e Refúgio em Angola',
    duracao: '20 min',
    conteudo: `
**Asilo e Refúgio em Angola**

**I. CONCEITOS**

- Refugiado: pessoa com fundado temor de perseguição (raça, religião, nacionalidade, opinião política)
- Asilado: protecção concedida por razões humanitárias
- Apátrida: pessoa sem nacionalidade

**II. PEDIDO DE REFÚGIO**

Pode ser solicitado nas fronteiras ou em território nacional. O requerente:
- Não pode ser expulso enquanto o pedido estiver pendente
- Tem direito a documentação provisória
- Pode aceder a saúde e educação
- Não pode ser punido por entrada ilegal

**III. DIREITOS DOS REFUGIADOS**

- Protecção contra devolução (non-refoulement)
- Documentos de identificação
- Acesso ao trabalho e à segurança social
- Reunião familiar
- Integração social e económica
`.trim()
  },
  {
    id: 'minint-sme-cap-05', numero: 5,
    titulo: 'Documentação de Estrangeiros e Registo',
    duracao: '20 min',
    conteudo: `
**Documentação de Estrangeiros**

**I. DOCUMENTOS EMITIDOS PELO SME**

- Visto de entrada (colado no passaporte)
- Autorização de residência (cartão)
- Declaração de entrada/saída
- Certidão de registo criminal estrangeiro
- Autorização de trabalho

**II. REGISTO DE ESTRANGEIROS**

O SME mantém um registo centralizado de todos os estrangeiros que entram e residem em Angola, incluindo:
- Dados biográficos e biométricos
- Histórico de vistos e autorizações
- Registos de entradas e saídas
- Situação migratória actual

**III. PERDA DE DOCUMENTOS**

Em caso de perda, furto ou extravio:
- Participação à polícia (48h)
- Solicitação de segunda via ao SME
- Pagamento de emolumentos
- Emissão de novo documento

**IV. EMOLUMENTOS E TAXAS**

Os serviços migratórios estão sujeitos ao pagamento de taxas e emolumentos fixados por diploma próprio.
`.trim()
  },
];

const minintSMEQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minint-sme-q-01',
    pergunta: 'O prazo máximo de permanência com visto de turismo em Angola é:',
    opcoes: [
      { id: 'a', texto: '15 dias' },
      { id: 'b', texto: '30 dias' },
      { id: 'c', texto: '60 dias' },
      { id: 'd', texto: '90 dias' },
    ],
    correta: 'b',
    explicacao: 'O visto de turismo permite estadia até 30 dias em Angola.',
  },
  {
    id: 'minint-sme-q-02',
    pergunta: 'A expulsão de um cidadão estrangeiro em situação ilegal pode incluir:',
    opcoes: [
      { id: 'a', texto: 'Prisão perpétua' },
      { id: 'b', texto: 'Interdição de reentrada por 3-10 anos' },
      { id: 'c', texto: 'Confisco de todos os bens' },
      { id: 'd', texto: 'Perda da nacionalidade angolana' },
    ],
    correta: 'b',
    explicacao: 'A expulsão pode ser acompanhada de interdição de reentrada por período de 3 a 10 anos.',
  },
  {
    id: 'minint-sme-q-03',
    pergunta: 'O princípio de non-refoulement significa que o refugiado:',
    opcoes: [
      { id: 'a', texto: 'Deve ser preso na fronteira' },
      { id: 'b', texto: 'Não pode ser devolvido ao país de perseguição' },
      { id: 'c', texto: 'Perde direito a asilo se trabalhar' },
      { id: 'd', texto: 'Deve pagar multa pela entrada ilegal' },
    ],
    correta: 'b',
    explicacao: 'Non-refoulement: proibição de devolver um refugiado para território onde sua vida ou liberdade esteja ameaçada.',
  },
  {
    id: 'minint-sme-q-04',
    pergunta: 'O registo de entradas e saídas de estrangeiros em Angola é feito no:',
    opcoes: [
      { id: 'a', texto: 'Sistema de Informação do MININT' },
      { id: 'b', texto: 'SIIF (Sistema Integrado de Fronteiras)' },
      { id: 'c', texto: 'Registo Civil Nacional' },
      { id: 'd', texto: 'Base de Dados da INTERPOL' },
    ],
    correta: 'b',
    explicacao: 'O SIIF (Sistema de Informação Integrado de Fronteiras) regista entradas e saídas de estrangeiros.',
  },
  {
    id: 'minint-sme-q-05',
    pergunta: 'Qual dos seguintes NÃO é um motivo de recusa de entrada em Angola?',
    opcoes: [
      { id: 'a', texto: 'Documentação incompleta' },
      { id: 'b', texto: 'Antecedentes criminais' },
      { id: 'c', texto: 'Falta de seguro de saúde' },
      { id: 'd', texto: 'Suspeita de imigração ilegal' },
    ],
    correta: 'c',
    explicacao: 'A falta de seguro de saúde não é motivo de recusa de entrada. Os motivos incluem documentação incompleta, antecedentes criminais, suspeita de imigração ilegal e perigo para ordem pública.',
  },
];

const minintSMEGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minint-sme-gap-01',
    subject: 'Regime de Estrangeiros',
    topicName: 'Tipos de Visto e Autorizações de Residência',
    accuracy: 35,
    totalQuestions: 22,
    correctAnswers: 8,
    errorReason: 'Confusão entre os tipos de visto (turismo, trabalho, estudo, residência) e respectivos prazos.',
    recommendedAction: 'Criar tabela com tipos de visto, prazos de validade, condições e direitos associados.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-sme-drill-01',
        question: 'O cidadão estrangeiro que deseja trabalhar em Angola deve solicitar:',
        options: ['Visto de Turismo', 'Visto de Trabalho', 'Visto de Trânsito', 'Visto de Estudo'],
        correctIndex: 1,
        explanation: 'O visto de trabalho permite o exercício de actividade profissional em Angola por até 1 ano.',
      },
    ],
  },
  {
    id: 'minint-sme-gap-02',
    subject: 'Controlo de Fronteiras',
    topicName: 'Procedimentos de Verificação Documental',
    accuracy: 48,
    totalQuestions: 16,
    correctAnswers: 8,
    errorReason: 'Dificuldade em identificar documentos falsos e em seguir o protocolo de verificação.',
    recommendedAction: 'Praticar com documentação real simulada e estudar os elementos de segurança dos passaportes e vistos.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 6 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minint-sme-drill-02',
        question: 'Na verificação documental na fronteira, o agente do SME deve:',
        options: [
          'Apenas olhar a fotografia',
          'Verificar autenticidade, validade e titular',
          'Aceitar documentos verbais',
          'Ignorar irregularidades menores',
        ],
        correctIndex: 1,
        explanation: 'O agente deve verificar a autenticidade do documento, validade do prazo e se o titular corresponde ao portador.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 15. MININT - SPCB (Protecção Civil e Bombeiros)
// ──────────────────────────────────────────────────────────────

const minintSPCBChapters: SubCareerChapter[] = [
  {
    id: 'minint-spcb-cap-01', numero: 1,
    titulo: 'Gestão de Riscos e Catástrofes',
    duracao: '30 min',
    conteudo: `
**Gestão de Riscos e Catástrofes**

**I. CONCEITOS FUNDAMENTAIS**

- Risco: probabilidade de ocorrência de um evento danoso
- Perigo: fonte de dano potencial
- Vulnerabilidade: susceptibilidade de uma comunidade ser afectada
- Catástrofe: evento súbito que causa danos e perturbação social

**II. FASES DA GESTÃO DE CATÁSTROFES**

1. Prevenção: medidas para evitar ou reduzir o risco
2. Preparação: planeamento, formação, treino
3. Resposta: acção imediata durante a emergência
4. Recuperação: restabelecimento da normalidade

**III. TIPOS DE RISCOS EM ANGOLA**

- Secas e estiagens (sul do país)
- Cheias e inundações (bacia do Kwanza, Bengo)
- Deslizamentos de terras (zonas urbanas precárias)
- Acidentes industriais e tecnológicos
- Incêndios urbanos e florestais

**IV. PLANO NACIONAL DE EMERGÊNCIA**

Coordenado pelo SPCB, envolve:
- Sistema de alerta precoce
- Equipas de intervenção rápida
- Centros de acolhimento temporário
- Logística de ajuda humanitária
`.trim()
  },
  {
    id: 'minint-spcb-cap-02', numero: 2,
    titulo: 'Primeiros Socorros Avançados',
    duracao: '30 min',
    conteudo: `
**Primeiros Socorros e Emergências Pré-Hospitalares**

**I. PRINCÍPIOS GERAIS**

- Avaliar a cena (segurança)
- Activar emergência médica
- Triagem de múltiplas vítimas
- ABCDE primário
- Monitorização contínua

**II. SUPORTE BÁSICO DE VIDA**

- Compressões torácicas (100-120/min)
- Ventilação (30:2)
- Desfibrilhação precoce (DAE)
- Posição lateral de segurança

**III. TRAUMATOLOGIA DE EMERGÊNCIA**

- Hemorragias: compressão directa, torniquete (último recurso)
- Fracturas: imobilização, tracção
- Queimaduras: arrefecimento, penso esterilizado
- TCE: imobilização cervical, escala de Glasgow

**IV. EMERGÊNCIAS CLÍNICAS**

- AVC: FAST, transporte urgente
- Enfarte agudo do miocárdio: AAS, nitratos
- Crise asmática: broncodilatadores, corticóides
- Choque anafilático: adrenalina IM
- Intoxicações: identificar agente, carvão activado
`.trim()
  },
  {
    id: 'minint-spcb-cap-03', numero: 3,
    titulo: 'Combate a Incêndios',
    duracao: '25 min',
    conteudo: `
**Combate a Incêndios**

**I. CLASSIFICAÇÃO DOS INCÊNDIOS (CLASSE)**

- Classe A: materiais sólidos (madeira, papel, tecido)
- Classe B: líquidos inflamáveis (gasolina, óleo, álcool)
- Classe C: equipamentos eléctricos energizados
- Classe D: metais combustíveis (magnésio, sódio)
- Classe F: óleos e gorduras de cozinha

**II. MÉTODOS DE EXTINÇÃO**

- Arrefecimento: reduzir temperatura (água)
- Abafamento: eliminar oxigénio (espuma, cobertor)
- Remoção: eliminar combustível
- Inibição química: interromper reacção (pó químico)

**III. AGENTES EXTINTORES**

- Água: Classe A (não usar em eléctricos ou líquidos inflamáveis)
- Espuma: Classes A e B
- Pó químico seco: ABC (uso geral), BC
- CO2: Classes B e C (limpo, sem resíduos)

**IV. EQUIPAMENTO DO BOMBEIRO**

- EPI completo: capacete, fato de aproximação, luvas, botas
- Aparelho respiratório isolante (ARI)
- Mangueiras, esguichos, uniões
- Escadas, cunhos, machados
- Detector de gases
`.trim()
  },
  {
    id: 'minint-spcb-cap-04', numero: 4,
    titulo: 'Resgate e Salvamento',
    duracao: '25 min',
    conteudo: `
**Resgate e Salvamento**

**I. TIPOS DE RESGATE**

- Resgate em altura: edifícios, taludes
- Resgate em espaços confinados: poços, túneis, cisternas
- Resgate em estruturas colapsadas: sismos, explosões
- Resgate aquático: afogamentos, inundações
- Resgate rodoviário: desencarceramento de vítimas

**II. TÉCNICAS DE RESGATE**

- Avaliação rápida da cena
- Estabilização da vítima
- Imobilização e protecção cervical
- Técnicas de desencarceramento (tesouras hidráulicas, alargadores)
- Transporte da vítima em maca

**III. SEGURANÇA DO RESGATADOR**

- Uso correcto de EPI
- Sistema de cabos e ancoragens
- Equipa de segurança (linha de vida)
- Comunicação permanente com a central
- Avaliação contínua dos riscos

**IV. TRIAGEM DE MÚLTIPLAS VÍTIMAS (START)**

- Vermelho: crítico, atendimento imediato
- Amarelo: urgente, atendimento diferido
- Verde: ligeiro, deambulante
- Preto: falecido/expectante
`.trim()
  },
  {
    id: 'minint-spcb-cap-05', numero: 5,
    titulo: 'Prevenção de Incêndios e Segurança contra Incêndios',
    duracao: '20 min',
    conteudo: `
**Prevenção de Incêndios**

**I. MEDIDAS DE PREVENÇÃO**

- Sensibilização e educação pública
- Vistoria de instalações (comerciais, industriais, residenciais)
- Verificação de sistemas de detecção e alarme
- Manutenção de extintores

**II. SISTEMAS DE DETECÇÃO E ALARME**

- Detectores de fumo (ionização, ópticos)
- Detectores de temperatura (térmicos)
- Detectores de gás
- Central de alarme
- Sinalização de emergência

**III. PLANO DE EVACUAÇÃO**

- Identificação de rotas de fuga
- Sinalização clara
- Pontos de encontro
- Simulacros regulares
- Responsáveis de evacuação por piso/zona

**IV. LEGISLAÇÃO DE SEGURANÇA CONTRA INCÊNDIOS**

- Regulamento Geral de Segurança contra Incêndios
- Licenciamento do SPCB
- Inspecções periódicas obrigatórias
`.trim()
  },
];

const minintSPCBQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minint-spcb-q-01',
    pergunta: 'Um incêndio em material eléctrico energizado é de classe:',
    opcoes: [
      { id: 'a', texto: 'Classe A' },
      { id: 'b', texto: 'Classe B' },
      { id: 'c', texto: 'Classe C' },
      { id: 'd', texto: 'Classe D' },
    ],
    correta: 'c',
    explicacao: 'Incêndios Classe C envolvem equipamentos eléctricos energizados.',
  },
  {
    id: 'minint-spcb-q-02',
    pergunta: 'Na triagem START, a vítima que não respira após desobstrução da via aérea é classificada como:',
    opcoes: [
      { id: 'a', texto: 'Vermelho' },
      { id: 'b', texto: 'Amarelo' },
      { id: 'c', texto: 'Verde' },
      { id: 'd', texto: 'Preto' },
    ],
    correta: 'd',
    explicacao: 'Na triagem START, vítima que não respira (após manobra de desobstrução) é classificada como preta (falecido/expectante).',
  },
  {
    id: 'minint-spcb-q-03',
    pergunta: 'O método de extinção que actua por redução da temperatura é:',
    opcoes: [
      { id: 'a', texto: 'Abafamento' },
      { id: 'b', texto: 'Arrefecimento' },
      { id: 'c', texto: 'Remoção' },
      { id: 'd', texto: 'Inibição química' },
    ],
    correta: 'b',
    explicacao: 'O arrefecimento actua reduzindo a temperatura do combustível, método principal da água.',
  },
  {
    id: 'minint-spcb-q-04',
    pergunta: 'A primeira prioridade num cenário de resgate é:',
    opcoes: [
      { id: 'a', texto: 'Resgatar a vítima o mais rápido possível' },
      { id: 'b', texto: 'Avaliar e garantir a segurança da cena' },
      { id: 'c', texto: 'Chamar a imprensa' },
      { id: 'd', texto: 'Recolher equipamentos' },
    ],
    correta: 'b',
    explicacao: 'A segurança da cena é sempre a primeira prioridade, protegendo o reanimador e evitando novas vítimas.',
  },
  {
    id: 'minint-spcb-q-05',
    pergunta: 'O extintor de CO2 é adequado para Classes:',
    opcoes: [
      { id: 'a', texto: 'A e B' },
      { id: 'b', texto: 'B e C' },
      { id: 'c', texto: 'A e D' },
      { id: 'd', texto: 'C e D' },
    ],
    correta: 'b',
    explicacao: 'O CO2 é indicado para Classes B (líquidos inflamáveis) e C (equipamentos eléctricos), por ser limpo e não condutor.',
  },
];

const minintSPCBGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minint-spcb-gap-01',
    subject: 'Combate a Incêndios',
    topicName: 'Classificação de Incêndios e Agentes Extintores',
    accuracy: 32,
    totalQuestions: 20,
    correctAnswers: 6,
    errorReason: 'Confusão na correspondência correcta entre classes de incêndio e agente extintor adequado.',
    recommendedAction: 'Criar quadro de correspondência Classe × Agente × Método de extinção.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-spcb-drill-01',
        question: 'Em qual destes incêndios o extintor de água é o mais indicado?',
        options: ['Sólidos comuns, como madeira, papel e tecido', 'Gasolina ou outros líquidos inflamáveis', 'Equipamento eléctrico sob tensão', 'Metais combustíveis, como magnésio'],
        correctIndex: 0,
        explanation: 'A água actua por arrefecimento e é adequada para sólidos comuns. Em líquidos inflamáveis espalha o fogo, em equipamento sob tensão há risco de electrocussão e em metais combustíveis pode provocar reacções violentas.',
      },
    ],
  },
  {
    id: 'minint-spcb-gap-02',
    subject: 'Primeiros Socorros',
    topicName: 'Triagem START e SBV',
    accuracy: 40,
    totalQuestions: 16,
    correctAnswers: 6,
    errorReason: 'Erros na sequência do SBV e na aplicação dos critérios de triagem START.',
    recommendedAction: 'Praticar algoritmo de SBV em manequim e simular triagem de 10 vítimas com START.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 5 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-spcb-drill-02',
        question: 'Na triagem START, o que avalia primeiro?',
        options: ['Nível de consciência', 'Respiração', 'Pulso radial', 'Deambulação'],
        correctIndex: 3,
        explanation: 'No START, primeiro avaliam-se as vítimas que deambulam (verdes), depois avalia-se respiração nas restantes.',
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// 16. MININT - SPE (Serviços Penitenciários)
// ──────────────────────────────────────────────────────────────

const minintSPEChapters: SubCareerChapter[] = [
  {
    id: 'minint-spe-cap-01', numero: 1,
    titulo: 'Lei Penitenciária (Lei n.º 8/08)',
    duracao: '30 min',
    conteudo: `
**Lei Penitenciária (Lei n.º 8/08, de 29 de Agosto)**

**I. PRINCÍPIOS GERAIS**

A execução das penas privativas de liberdade visa:
- A reinserção social do recluso
- A protecção da sociedade
- O respeito pela dignidade humana
- A individualização da pena

**II. TIPOS DE ESTABELECIMENTOS PRISIONAIS**

Os estabelecimentos prisionais distinguem-se, nomeadamente, entre os destinados a presos preventivos e os destinados ao cumprimento de penas, e podem ter secções especiais (por exemplo, para mulheres e jovens).

**III. EXECUÇÃO DA PENA E CLASSIFICAÇÃO DOS RECLUSOS**

Os reclusos são classificados e afectos a regimes de execução com diferentes níveis de segurança, segundo critérios como a natureza do crime, a perigosidade, a duração da pena e as necessidades de reinserção, nos termos da Lei Penitenciária. A liberdade condicional não é um regime prisional: é uma medida decidida pelo tribunal, que permite ao condenado cumprir em liberdade, sob condições, a parte final da pena.

**IV. DIREITOS DOS RECLUSOS**

- Alimentação, vestuário e alojamento condignos
- Assistência médica e medicamentosa
- Contacto com o exterior (visitas, correspondência)
- Trabalho remunerado
- Educação e formação profissional
- Assistência religiosa
- Queixa e petição
`.trim()
  },
  {
    id: 'minint-spe-cap-02', numero: 2,
    titulo: 'Direitos dos Reclusos',
    duracao: '25 min',
    conteudo: `
**Direitos dos Reclusos**

**I. DIREITOS FUNDAMENTAIS**

Apesar da privação de liberdade, o recluso mantém todos os direitos que não sejam incompatíveis com a condenação:
- Direito à vida e integridade física
- Direito à saúde (padrão comunitário)
- Direito à educação e formação
- Direito ao trabalho e à remuneração
- Liberdade de pensamento e religião
- Acesso à justiça e advogado

**II. PROIBIÇÕES ABSOLUTAS**

- Tortura e maus-tratos
- Tratamento cruel, degradante ou desumano
- Discriminação racial, étnica, religiosa
- Castigos corporais
- Isolamento prolongado

**III. CONTACTO COM O EXTERIOR**

- Visitas de familiares (mínimo mensal)
- Visitas íntimas (cônjuge/companheiro)
- Correspondência escrita
- Chamadas telefónicas
- Saídas precárias (razões familiares)

**IV. MECANISMOS DE QUEIXA E RECLAMAÇÃO**

- Petição ao director do estabelecimento
- Recurso ao tribunal de execução de penas
- Queixa ao Provedor de Justiça
- Contacto com organizações de direitos humanos
`.trim()
  },
  {
    id: 'minint-spe-cap-03', numero: 3,
    titulo: 'Reabilitação e Reinserção Social',
    duracao: '25 min',
    conteudo: `
**Reabilitação e Reinserção Social de Reclusos**

**I. PROGRAMA DE REINSERÇÃO**

Objectivo: preparar o recluso para o regresso à vida em liberdade.

**Eixos de intervenção:**
- Educação: alfabetização, ensino básico, secundário
- Formação profissional: carpintaria, serralharia, agricultura
- Trabalho penitenciário: remunerado e formativo
- Apoio psicológico e social
- Tratamento de adições

**II. LIBERDADE CONDICIONAL**

Requisitos:
- Cumprimento de metade da pena (ou 2/3)
- Bons antecedentes prisionais
- Plano de reinserção pós-libertação
- Parecer favorável do conselho técnico

**III. APOIO PÓS-LIBERTAÇÃO**

- Documentação (BI, registo criminal)
- Apoio na procura de emprego
- Encaminhamento para serviços sociais
- Acompanhamento psicológico
- Alojamento temporário

**IV. FACTORES DE REINCIDÊNCIA**

- Falta de qualificação profissional
- Estigma social e discriminação
- Ausência de suporte familiar
- Problemas de saúde mental e adições
- Falta de alojamento na saída
`.trim()
  },
  {
    id: 'minint-spe-cap-04', numero: 4,
    titulo: 'Organização e Segurança Prisional',
    duracao: '25 min',
    conteudo: `
**Organização e Segurança Prisional**

**I. ESTRUTURA DO SPE**

- Direcção Nacional dos Serviços Penitenciários
- Direcções Provinciais
- Estabelecimentos Prisionais

**II. SEGURANÇA PRISIONAL**

- Segurança perimetral (muros, vedação, torres)
- Segurança interna (rondas, revistas)
- Controlo de acessos
- Video-vigilância
- Procedimentos de contagem de reclusos

**III. CLASSIFICAÇÃO DE RECLUSOS**

- Por tipo de crime
- Por perigosidade
- Por tempo de pena
- Por idade
- Por necessidades especiais

**IV. REGIME DISCIPLINAR**

- As sanções disciplinares são as previstas na Lei Penitenciária e só podem ser aplicadas após audiência e defesa do recluso.
- O isolamento disciplinar é uma medida excepcional e limitada no tempo.
- As Regras de Nelson Mandela (ONU) proíbem o isolamento prolongado, isto é, por mais de 15 dias consecutivos, e o isolamento por tempo indeterminado.
`.trim()
  },
  {
    id: 'minint-spe-cap-05', numero: 5,
    titulo: 'Direitos Humanos e Normas Internacionais',
    duracao: '20 min',
    conteudo: `
**Direitos Humanos no Sistema Penitenciário**

**I. REGRAS MÍNIMAS DA ONU (REGRAS DE NELSON MANDELA)**

- Dignidade inerente a todos os reclusos
- Proibição de tortura
- Condições materiais de detenção adequadas
- Assistência médica regular
- Educação, trabalho e lazer

**II. REGRAS DE BANGKOK (MULHERES RECLUSAS)**

- Protecção contra violência de género
- Acompanhamento pré-natal e pós-parto
- Crianças em estabelecimentos prisionais
- Alternativas à prisão para grávidas
`.trim()
  },
];

// ──────────────────────────────────────────────────────────────
// 3. EXPORTAÇÃO DOS DADOS
// ──────────────────────────────────────────────────────────────

export const minintSPEGaps: SubCareerKnowledgeGap[] = [
  {
    id: 'minint-spe-gap-01',
    subject: 'Segurança Prisional',
    topicName: 'Controlo de Segurança Interna',
    accuracy: 35,
    totalQuestions: 20,
    correctAnswers: 7,
    errorReason: 'Dificuldade nos procedimentos de segurança interna e controlo de movimentação de reclusos.',
    recommendedAction: 'Revisar protocolos de segurança e simular situações de emergência prisional.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-spe-drill-01',
        question: 'Segundo as Regras de Nelson Mandela, considera-se isolamento prolongado (proibido) o que excede:',
        options: ['7 dias consecutivos', '15 dias consecutivos', '30 dias consecutivos', '60 dias consecutivos'],
        correctIndex: 1,
        explanation: 'As Regras de Nelson Mandela (regras 43 e 44) definem como prolongado o isolamento superior a 15 dias consecutivos e proíbem-no.',
      },
    ],
  },
  {
    id: 'minint-spe-gap-02',
    subject: 'Direitos Humanos',
    topicName: 'Regras de Bangkok para Mulheres Reclusas',
    accuracy: 45,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Confusão sobre os direitos específicos das mulheres reclusas e cuidados pré-natais.',
    recommendedAction: 'Estudar as Regras de Bangkok e protocolos específicos para mulheres grávidas em prisão.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 5 dias',
    priority: false,
    drillQuestions: [
      {
        id: 'minint-spe-drill-02',
        question: 'As Regras de Bangkok destinam-se especificamente a:',
        options: ['Homens em prisão preventiva', 'Mulheres reclusas', 'Menores infractores', 'Presos políticos'],
        correctIndex: 1,
        explanation: 'As Regras de Bangkok são um conjunto de normas específicas para o tratamento de mulheres reclusas.',
      },
    ],
  },
];

const minintSPEQuizzes: SubCareerQuizQuestion[] = [
  {
    id: 'minint-spe-q-01',
    pergunta: 'Qual o objectivo principal da execução das penas privativas de liberdade em Angola?',
    opcoes: [
      { id: 'a', texto: 'Punição exemplar do recluso' },
      { id: 'b', texto: 'Reinserção social do recluso' },
      { id: 'c', texto: 'Isolamento total da sociedade' },
      { id: 'd', texto: 'Trabalho forçado' },
    ],
    correta: 'b',
    explicacao: 'A execução das penas visa a reinserção social do recluso, a protecção da sociedade e o respeito pela dignidade humana.',
  },
  {
    id: 'minint-spe-q-02',
    pergunta: 'Segundo as Regras de Nelson Mandela, o isolamento de um recluso é considerado prolongado, e por isso proibido, quando excede:',
    opcoes: [
      { id: 'a', texto: '7 dias consecutivos' },
      { id: 'b', texto: '15 dias consecutivos' },
      { id: 'c', texto: '30 dias consecutivos' },
      { id: 'd', texto: '60 dias consecutivos' },
    ],
    correta: 'b',
    explicacao: 'As Regras de Nelson Mandela (regras 43 e 44) definem como prolongado o isolamento superior a 15 dias consecutivos e proíbem-no, tal como o isolamento por tempo indeterminado.',
  },
  {
    id: 'minint-spe-q-03',
    pergunta: 'As Regras de Bangkok da ONU destinam-se especificamente a:',
    opcoes: [
      { id: 'a', texto: 'Homens em prisão preventiva' },
      { id: 'b', texto: 'Mulheres reclusas' },
      { id: 'c', texto: 'Menores infractores' },
      { id: 'd', texto: 'Presos políticos' },
    ],
    correta: 'b',
    explicacao: 'As Regras de Bangkok são um conjunto de normas específicas para o tratamento de mulheres reclusas.',
  },
  {
    id: 'minint-spe-q-04',
    pergunta: 'A liberdade condicional é:',
    opcoes: [
      { id: 'a', texto: 'Um regime prisional decidido pelo director do estabelecimento' },
      { id: 'b', texto: 'Uma licença de saída de fim-de-semana' },
      { id: 'c', texto: 'Uma medida decidida pelo tribunal, que permite cumprir em liberdade, sob condições, a parte final da pena' },
      { id: 'd', texto: 'Uma forma de amnistia' },
    ],
    correta: 'c',
    explicacao: 'A liberdade condicional não é um regime prisional nem uma amnistia. É decidida pelo tribunal e permite ao condenado cumprir a parte final da pena em liberdade, sujeito a condições.',
  },
  {
    id: 'minint-spe-q-05',
    pergunta: 'Durante o cumprimento da pena, o recluso:',
    opcoes: [
      { id: 'a', texto: 'Perde todos os direitos fundamentais' },
      { id: 'b', texto: 'Mantém os direitos fundamentais, salvo as limitações inerentes à condenação e às exigências da execução da pena' },
      { id: 'c', texto: 'Pode ser submetido a castigos corporais' },
      { id: 'd', texto: 'Fica impedido de receber assistência médica' },
    ],
    correta: 'b',
    explicacao: 'A Constituição e a Lei Penitenciária garantem ao recluso os direitos fundamentais compatíveis com a condenação. A tortura, os castigos corporais e os tratamentos degradantes são proibidos.',
  },
];

export const minintSPEData: SubCareerData = {
  chapters: minintSPEChapters,
  quizzes: minintSPEQuizzes,
  knowledgeGaps: minintSPEGaps,
};

export const minsaMedicoGeralData: SubCareerData = {
  chapters: minsaMedicoGeralChapters,
  quizzes: minsaMedicoGeralQuizzes,
  knowledgeGaps: minsaMedicoGeralGaps,
};

export const minsaEnfermeiroData: SubCareerData = {
  chapters: minsaEnfermeiroChapters,
  quizzes: minsaEnfermeiroQuizzes,
  knowledgeGaps: minsaEnfermeiroGaps,
};

export const minsaFarmaceuticoData: SubCareerData = {
  chapters: minsaFarmaceuticoChapters,
  quizzes: minsaFarmaceuticoQuizzes,
  knowledgeGaps: minsaFarmaceuticoGaps,
};

export const minsaLaboratoristaData: SubCareerData = {
  chapters: minsaLaboratoristaChapters,
  quizzes: minsaLaboratoristaQuizzes,
  knowledgeGaps: minsaLaboratoristaGaps,
};

export const minsaAdministrativoData: SubCareerData = {
  chapters: minsaAdminChapters,
  quizzes: minsaAdminQuizzes,
  knowledgeGaps: minsaAdminGaps,
};

export const medPrimarioData: SubCareerData = {
  chapters: medPrimarioChapters,
  quizzes: medPrimarioQuizzes,
  knowledgeGaps: medPrimarioGaps,
};

export const medSecundarioData: SubCareerData = {
  chapters: medSecundarioChapters,
  quizzes: medSecundarioQuizzes,
  knowledgeGaps: medSecundarioGaps,
};

export const medMatematicaData: SubCareerData = {
  chapters: medMatematicaChapters,
  quizzes: medMatematicaQuizzes,
  knowledgeGaps: medMatematicaGaps,
};

export const medPortuguesData: SubCareerData = {
  chapters: medPortuguesChapters,
  quizzes: medPortuguesQuizzes,
  knowledgeGaps: medPortuguesGaps,
};

export const medHistoriaData: SubCareerData = {
  chapters: medHistoriaChapters,
  quizzes: medHistoriaQuizzes,
  knowledgeGaps: medHistoriaGaps,
};

export const medGeografiaData: SubCareerData = {
  chapters: medGeografiaChapters,
  quizzes: medGeografiaQuizzes,
  knowledgeGaps: medGeografiaGaps,
};

export const medFisicaQuimicaData: SubCareerData = {
  chapters: medFisicaQuimicaChapters,
  quizzes: medFisicaQuimicaQuizzes,
  knowledgeGaps: medFisicaQuimicaGaps,
};

export const minintPNData: SubCareerData = {
  chapters: minintPNChapters,
  quizzes: minintPNQuizzes,
  knowledgeGaps: minintPNGaps,
};

export const minintSICData: SubCareerData = {
  chapters: minintSICChapters,
  quizzes: minintSICQuizzes,
  knowledgeGaps: minintSICGaps,
};

export const minintSMEData: SubCareerData = {
  chapters: minintSMEChapters,
  quizzes: minintSMEQuizzes,
  knowledgeGaps: minintSMEGaps,
};

export const minintSPCBData: SubCareerData = {
  chapters: minintSPCBChapters,
  quizzes: minintSPCBQuizzes,
  knowledgeGaps: minintSPCBGaps,
};

export const allSubCareerData: Record<string, SubCareerData> = {
  // MINSA - Médico Geral
  'minsa-medico': minsaMedicoGeralData,
  'minsa-enfermeiro': minsaEnfermeiroData,
  'minsa-farmaceutico': minsaFarmaceuticoData,
  'minsa-laboratorista': minsaLaboratoristaData,
  'minsa-administrativo': minsaAdministrativoData,
  
  // Ministério da Educação - Docência
  'med-primario': medPrimarioData,
  'med-secundario': medSecundarioData,
  'med-matematica': medMatematicaData,
  'med-portugues': medPortuguesData,
  'med-historia': medHistoriaData,
  'med-geografia': medGeografiaData,
  'med-fisica-quimica': medFisicaQuimicaData,
  
  // Ministério do Interior - Polícia Nacional
  'minint-pn': minintPNData,
  'minint-sic': minintSICData,
  'minint-sme': minintSMEData,
  'minint-spcb': minintSPCBData,
  'minint-spe': minintSPEData,
};

// ──────────────────────────────────────────────────────────────
// 17. FUNÇÕES DE ACESSO PÚBLICO
// ──────────────────────────────────────────────────────────────

export function getSubCareerData(subCareerKey: string): SubCareerData | undefined {
  return allSubCareerData[subCareerKey];
}

export function getSubCareerChapters(subCareerKey: string): SubCareerChapter[] {
  const data = allSubCareerData[subCareerKey];
  return data?.chapters || [];
}

export function getSubCareerQuizzes(subCareerKey: string): SubCareerQuizQuestion[] {
  const data = allSubCareerData[subCareerKey];
  return data?.quizzes || [];
}

export function getSubCareerKnowledgeGaps(subCareerKey: string): SubCareerKnowledgeGap[] {
  const data = allSubCareerData[subCareerKey];
  return data?.knowledgeGaps || [];
}

export function listAllSubCareers(): string[] {
  return Object.keys(allSubCareerData);
}

export function getSubCareersByMinistry(ministry: 'minsa' | 'med' | 'minint'): Record<string, SubCareerData> {
  const prefix = ministry + '-';
  const result: Record<string, SubCareerData> = {};
  for (const [key, data] of Object.entries(allSubCareerData)) {
    if (key.startsWith(prefix)) result[key] = data;
  }
  return result;
}

// Exportação concluída
