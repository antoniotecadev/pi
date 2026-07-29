'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Zap,
  Check,
  ChevronRight,
  FileText,
  Bookmark,
  Award,
  Layers,
  ListTodo,
  Plus,
  Compass,
  GraduationCap,
  Target
} from 'lucide-react';

export interface RoadmapMaterial {
  id: string;
  fase: number; // 1, 2, 3, 4
  faseNome: string;
  titulo: string;
  descricao: string;
  tipo: 'legisla' | 'exercicio' | 'simulado' | 'resumo' | 'audio';
  duracaoHoras: number;
  importancia: 'Essencial' | 'Importante' | 'Complementar';
  xp: number;
  status: 'pendente' | 'em_progresso' | 'concluido';
  capituloRef?: string;
  linkAction?: string;
}

export interface ContestRoadmapData {
  id: string;
  sigla: string;
  nome: string;
  ministerio: string;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  icon: string;
  dataExame: string;
  diasRestantes: number;
  horasTotaisRecomendadas: number;
  descricaoRoadmap: string;
  fases: {
    numero: number;
    titulo: string;
    descricao: string;
  }[];
  materiais: RoadmapMaterial[];
}

function calculateDaysUntil(dateStr: string): number {
  const today = new Date();
  const target = new Date(dateStr);
  const diff = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export const contestRoadmaps: ContestRoadmapData[] = [
  {
    id: 'minint',
    sigla: 'MININT',
    nome: 'Ministério do Interior',
    ministerio: 'Forças de Segurança e Ordem Pública',
    color: '#B91C1C',
    bgLight: '#FEF2F2',
    borderColor: '#FECACA',
    textColor: '#7F1D1D',
    icon: '🛡️',
    dataExame: '15 de Setembro de 2026',
    diasRestantes: calculateDaysUntil('2026-09-15'),
    horasTotaisRecomendadas: 50,
    descricaoRoadmap: 'Roteiro oficial guiado para Carreiras de Segurança Nacional (PNA, SIC, SME, SPCB).',
    fases: [
      { numero: 1, titulo: 'Fase 1: Legislação do Estado & Direitos Humanos', descricao: 'Bases constitucionais, princípios da administração pública e direitos fundamentais.' },
      { numero: 2, titulo: 'Fase 2: Legislação Específica da Segurança', descricao: 'Lei Orgânica da PNA/SIC, estatutos disciplinares e regulamentos das Forças de Segurança.' },
      { numero: 3, titulo: 'Fase 3: Raciocínio Lógico & Cultura Geral', descricao: 'Lógica dedutiva, história de Angola e actualidades geopolíticas e sociais.' },
      { numero: 4, titulo: 'Fase 4: Simulados Intensivos & Casos Práticos', descricao: 'Resolução de provas anteriores do MININT e simulados com tempo cronometrado.' }
    ],
    materiais: [
      {
        id: 'minint-01',
        fase: 1,
        faseNome: 'Fase 1: Legislação do Estado',
        titulo: 'Constituição da República de Angola (CRA) — Título III & IV',
        descricao: 'Direitos, deveres e garantias fundamentais e organização do Poder Executivo.',
        tipo: 'legisla',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'concluido',
        capituloRef: 'cap-02'
      },
      {
        id: 'minint-02',
        fase: 1,
        faseNome: 'Fase 1: Legislação do Estado',
        titulo: 'Lei da Probidade Pública (Lei n.º 3/10)',
        descricao: 'Deveres de imparcialidade, integridade e regime de incompatibilidades do agente público.',
        tipo: 'legisla',
        duracaoHoras: 3,
        importancia: 'Essencial',
        xp: 150,
        status: 'concluido',
        capituloRef: 'cap-04'
      },
      {
        id: 'minint-03',
        fase: 2,
        faseNome: 'Fase 2: Legislação Específica',
        titulo: 'Lei Orgânica da Polícia Nacional de Angola (PNA)',
        descricao: 'Estrutura de comando, órgãos de apoio, atribuições e uso da força pública.',
        tipo: 'legisla',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 250,
        status: 'em_progresso',
        capituloRef: 'cap-02'
      },
      {
        id: 'minint-04',
        fase: 2,
        faseNome: 'Fase 2: Legislação Específica',
        titulo: 'Regulamento Disciplinar da PNA / Forças de Segurança',
        descricao: 'Devida vênia, infrações disciplinares, escala de sanções e processos de inquérito.',
        tipo: 'resumo',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'em_progresso',
        capituloRef: 'cap-05'
      },
      {
        id: 'minint-05',
        fase: 3,
        faseNome: 'Fase 3: Raciocínio Lógico & Cultura',
        titulo: 'Lógica Dedutiva e Raciocínio Quantitativo',
        descricao: 'Tabelas verdade, silogismos, sequências e interpretação de dados estruturados.',
        tipo: 'exercicio',
        duracaoHoras: 6,
        importancia: 'Importante',
        xp: 180,
        status: 'pendente'
      },
      {
        id: 'minint-06',
        fase: 3,
        faseNome: 'Fase 3: Raciocínio Lógico & Cultura',
        titulo: 'Cultura Geral e Geografia Humana de Angola',
        descricao: 'Divisão político-administrativa de Angola, marcos históricos e dados socioeconómicos.',
        tipo: 'resumo',
        duracaoHoras: 3,
        importancia: 'Complementar',
        xp: 120,
        status: 'pendente'
      },
      {
        id: 'minint-07',
        fase: 4,
        faseNome: 'Fase 4: Simulados Intensivos',
        titulo: 'Simulado Geral MININT #1 — Prova Tipo A',
        descricao: '50 questões com cronómetro de 90 minutos para aferição de preparação real.',
        tipo: 'simulado',
        duracaoHoras: 2,
        importancia: 'Essencial',
        xp: 300,
        status: 'pendente'
      },
      {
        id: 'minint-08',
        fase: 4,
        faseNome: 'Fase 4: Simulados Intensivos',
        titulo: 'Simulado Geral MININT #2 — Questões Comentadas',
        descricao: 'Análise detalhada de erros comuns em exames anteriores de carreiras de segurança.',
        tipo: 'simulado',
        duracaoHoras: 3,
        importancia: 'Importante',
        xp: 250,
        status: 'pendente'
      }
    ]
  },
  {
    id: 'minsa',
    sigla: 'MINSA',
    nome: 'Ministério da Saúde',
    ministerio: 'Saúde Pública e Serviço Nacional de Saúde',
    color: '#15803D',
    bgLight: '#F0FDF4',
    borderColor: '#BBF7D0',
    textColor: '#14532D',
    icon: '🏥',
    dataExame: '28 de Outubro de 2026',
    diasRestantes: calculateDaysUntil('2026-10-28'),
    horasTotaisRecomendadas: 45,
    descricaoRoadmap: 'Roteiro de estudo para Profissionais de Saúde (Médicos, Enfermeiros e Técnicos Diagnósticos).',
    fases: [
      { numero: 1, titulo: 'Fase 1: Legislação do Serviço Nacional de Saúde', descricao: 'Lei de Bases da Saúde, ética e deontologia médica e hospitalar.' },
      { numero: 2, titulo: 'Fase 2: Saúde Pública & Epidemiologia Nacional', descricao: 'Programas de vacinação, controlo de malária, tuberculose e HIV em Angola.' },
      { numero: 3, titulo: 'Fase 3: Procedimentos Clínicos & Emergências', descricao: 'Suporte básico de vida, triagem hospitalar e cuidados primários.' },
      { numero: 4, titulo: 'Fase 4: Simulados Pedagógicos da Carreira Médica', descricao: 'Questões práticas comentadas e simulados da comissão de concurso.' }
    ],
    materiais: [
      {
        id: 'minsa-01',
        fase: 1,
        faseNome: 'Fase 1: Legislação do SNS',
        titulo: 'Lei de Bases da Saúde de Angola (Lei n.º 21/92)',
        descricao: 'Princípios fundamentais do SNS, universalidade e direitos dos utentes.',
        tipo: 'legisla',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'concluido'
      },
      {
        id: 'minsa-02',
        fase: 1,
        faseNome: 'Fase 1: Legislação do SNS',
        titulo: 'Código de Ética e Deontologia Profissional da Saúde',
        descricao: 'Sigilo médico, consentimento informado e responsabilidade civil-penal.',
        tipo: 'resumo',
        duracaoHoras: 3,
        importancia: 'Essencial',
        xp: 150,
        status: 'concluido'
      },
      {
        id: 'minsa-03',
        fase: 2,
        faseNome: 'Fase 2: Saúde Pública',
        titulo: 'Diretrizes Nacionais de Combate à Malária e Dengue',
        descricao: 'Diagnóstico rápido, protocolos terapêuticos e prevenção comunitária.',
        tipo: 'resumo',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 220,
        status: 'em_progresso'
      },
      {
        id: 'minsa-04',
        fase: 3,
        faseNome: 'Fase 3: Procedimentos Clínicos',
        titulo: 'Protocolo de Emergência & Suporte Básico de Vida',
        descricao: 'Abordagem ao doente crítico, reanimação e biossegurança.',
        tipo: 'exercicio',
        duracaoHoras: 4,
        importancia: 'Importante',
        xp: 180,
        status: 'pendente'
      },
      {
        id: 'minsa-05',
        fase: 4,
        faseNome: 'Fase 4: Simulados Pedagógicos',
        titulo: 'Simulado de Saúde Pública MINSA',
        descricao: '40 questões objetivas sobre saúde comunitária e epidemiologia.',
        tipo: 'simulado',
        duracaoHoras: 2,
        importancia: 'Essencial',
        xp: 300,
        status: 'pendente'
      }
    ]
  },
  {
    id: 'med',
    sigla: 'MED',
    nome: 'Ministério da Educação',
    ministerio: 'Ensino Primário, Secundário e Pedagogia',
    color: '#1D4ED8',
    bgLight: '#EFF6FF',
    borderColor: '#BFDBFE',
    textColor: '#1E3A8A',
    icon: '📚',
    dataExame: '10 de Novembro de 2026',
    diasRestantes: calculateDaysUntil('2026-11-10'),
    horasTotaisRecomendadas: 40,
    descricaoRoadmap: 'Trilha de preparação pedagógica e de conteúdos programáticos para Docentes.',
    fases: [
      { numero: 1, titulo: 'Fase 1: Lei de Bases do Sistema de Educação', descricao: 'Lei n.º 17/16, subsistemas de ensino e política educativa nacional.' },
      { numero: 2, titulo: 'Fase 2: Didática Geral & Psicopedagogia', descricao: 'Planificação de aulas, avaliação das aprendizagens e gestão de sala.' },
      { numero: 3, titulo: 'Fase 3: Língua Portuguesa & Técnica de Expressão', descricao: 'Gramática normativa, coesão, coerência e redação pedagógica.' },
      { numero: 4, titulo: 'Fase 4: Simulados Pedagógicos de Concurso', descricao: 'Provas anteriores de professores e questões de casos práticos.' }
    ],
    materiais: [
      {
        id: 'med-01',
        fase: 1,
        faseNome: 'Fase 1: Lei de Bases da Educação',
        titulo: 'Lei de Bases do Sistema de Educação (Lei n.º 17/16 alterada pela Lei 32/20)',
        descricao: 'Estruturação dos subsistemas de ensino e deveres dos educadores.',
        tipo: 'legisla',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'concluido'
      },
      {
        id: 'med-02',
        fase: 2,
        faseNome: 'Fase 2: Didática & Psicopedagogia',
        titulo: 'Metodologias de Ensino e Avaliação Formativa',
        descricao: 'Taxonomia de Bloom, elaboração de testes e avaliação contínua.',
        tipo: 'resumo',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 220,
        status: 'em_progresso'
      },
      {
        id: 'med-03',
        fase: 3,
        faseNome: 'Fase 3: Língua Portuguesa',
        titulo: 'Sintaxe da Língua Portuguesa & Ortografia Oficial',
        descricao: 'Concordância verbal/nominal, regência e pontuação.',
        tipo: 'exercicio',
        duracaoHoras: 6,
        importancia: 'Essencial',
        xp: 250,
        status: 'pendente'
      },
      {
        id: 'med-04',
        fase: 4,
        faseNome: 'Fase 4: Simulados Pedagógicos',
        titulo: 'Simulado Global para Professores MED',
        descricao: 'Simulação de exame do MED com foco em didática e legislação.',
        tipo: 'simulado',
        duracaoHoras: 2.5,
        importancia: 'Essencial',
        xp: 300,
        status: 'pendente'
      }
    ]
  },
  {
    id: 'agt',
    sigla: 'AGT',
    nome: 'Autoridade Geral Tributária',
    ministerio: 'Finanças Públicas e Administração Fiscal',
    color: '#B45309',
    bgLight: '#FFFBEB',
    borderColor: '#FDE68A',
    textColor: '#78350F',
    icon: '💼',
    dataExame: '20 de Outubro de 2026',
    diasRestantes: calculateDaysUntil('2026-10-20'),
    horasTotaisRecomendadas: 60,
    descricaoRoadmap: 'Roteiro especializado para Inspectores, Auditores e Técnicos Tributários.',
    fases: [
      { numero: 1, titulo: 'Fase 1: Direito Tributário & Código Geral Tributário', descricao: 'Obrigações fiscais, impostos diretos/indiretos e garantias dos contribuintes.' },
      { numero: 2, titulo: 'Fase 2: Finanças Públicas & Contabilidade Geral', descricao: 'Orçamento Geral do Estado (OGE), contabilidade e balanços.' },
      { numero: 3, titulo: 'Fase 3: Legislação Aduaneira & IVA', descricao: 'Código do IVA, pauta aduaneira e regimes de tributação.' },
      { numero: 4, titulo: 'Fase 4: Simulados de Auditoria & Casos Práticos', descricao: 'Estudos de caso de auditoria fiscal e provas da AGT.' }
    ],
    materiais: [
      {
        id: 'agt-01',
        fase: 1,
        faseNome: 'Fase 1: Direito Tributário',
        titulo: 'Código Geral Tributário de Angola (CGT)',
        descricao: 'Relação jurídico-tributária, infracções fiscais e garantias.',
        tipo: 'legisla',
        duracaoHoras: 6,
        importancia: 'Essencial',
        xp: 250,
        status: 'concluido'
      },
      {
        id: 'agt-02',
        fase: 2,
        faseNome: 'Fase 2: Finanças Públicas',
        titulo: 'Lei do Orçamento Geral do Estado (OGE)',
        descricao: 'Ciclo orçamental, execução de despesas e receitas públicas.',
        tipo: 'resumo',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 200,
        status: 'em_progresso'
      },
      {
        id: 'agt-03',
        fase: 3,
        faseNome: 'Fase 3: Legislação Aduaneira & IVA',
        titulo: 'Código do Imposto sobre o Valor Acrescentado (IVA)',
        descricao: 'Isenções, liquidação, dedução e obrigações acessórias.',
        tipo: 'legisla',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 220,
        status: 'pendente'
      },
      {
        id: 'agt-04',
        fase: 4,
        faseNome: 'Fase 4: Simulados de Auditoria',
        titulo: 'Simulado Oficial AGT — Fiscalidade & Contabilidade',
        descricao: '50 questões práticas com cálculo de tributos e liquidação.',
        tipo: 'simulado',
        duracaoHoras: 3,
        importancia: 'Essencial',
        xp: 350,
        status: 'pendente'
      }
    ]
  },
  {
    id: 'inss',
    sigla: 'INSS',
    nome: 'Instituto Nacional de Segurança Social',
    ministerio: 'Segurança Social e Proteção do Trabalhador',
    color: '#6D28D9',
    bgLight: '#F5F3FF',
    borderColor: '#DDD6FE',
    textColor: '#4C1D95',
    icon: '🏛️',
    dataExame: '05 de Dezembro de 2026',
    diasRestantes: calculateDaysUntil('2026-12-05'),
    horasTotaisRecomendadas: 35,
    descricaoRoadmap: 'Roteiro de estudo para Técnicos e Inspectores de Segurança Social.',
    fases: [
      { numero: 1, titulo: 'Fase 1: Lei da Proteção Social', descricao: 'Lei n.º 07/04 de Bases da Proteção Social e decretos regulamentares.' },
      { numero: 2, titulo: 'Fase 2: Regimes de Contribuição & Prestações', descricao: 'Reforma, invalidez, maternidade, sobrevivência e acidentes de trabalho.' },
      { numero: 3, titulo: 'Fase 3: Direito do Trabalho & Contratos', descricao: 'Lei Geral do Trabalho de Angola (Lei 12/23) e relações laborais.' },
      { numero: 4, titulo: 'Fase 4: Simulados Práticos INSS', descricao: 'Provas e resoluções de casos práticos de contribuições.' }
    ],
    materiais: [
      {
        id: 'inss-01',
        fase: 1,
        faseNome: 'Fase 1: Lei da Proteção Social',
        titulo: 'Lei n.º 07/04 — Lei de Bases da Proteção Social',
        descricao: 'Arquitetura do sistema de segurança social angolano.',
        tipo: 'legisla',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'concluido'
      },
      {
        id: 'inss-02',
        fase: 2,
        faseNome: 'Fase 2: Regimes de Contribuição',
        titulo: 'Regulamento das Prestações Sociais & Reformas',
        descricao: 'Cálculo de pensões de velhice, subsídios de maternidade e morte.',
        tipo: 'resumo',
        duracaoHoras: 4,
        importancia: 'Essencial',
        xp: 200,
        status: 'em_progresso'
      },
      {
        id: 'inss-03',
        fase: 3,
        faseNome: 'Fase 3: Direito do Trabalho',
        titulo: 'Nova Lei Geral do Trabalho (Lei n.º 12/23)',
        descricao: 'Contratos de trabalho, indemnizações e direitos dos trabalhadores.',
        tipo: 'legisla',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 220,
        status: 'pendente'
      },
      {
        id: 'inss-04',
        fase: 4,
        faseNome: 'Fase 4: Simulados Práticos',
        titulo: 'Simulado do Concurso INSS',
        descricao: '40 questões objetivas sobre regimes contributivos.',
        tipo: 'simulado',
        duracaoHoras: 2,
        importancia: 'Essencial',
        xp: 300,
        status: 'pendente'
      }
    ]
  },
  {
    id: 'bna',
    sigla: 'BNA',
    nome: 'Banco Nacional de Angola',
    ministerio: 'Regulação Bancária e Política Monetária',
    color: '#0E7490',
    bgLight: '#ECFEFF',
    borderColor: '#A5F3FC',
    textColor: '#164E63',
    icon: '🪙',
    dataExame: '18 de Novembro de 2026',
    diasRestantes: calculateDaysUntil('2026-11-18'),
    horasTotaisRecomendadas: 55,
    descricaoRoadmap: 'Roteiro técnico para Economistas, Juristas e Analistas do BNA.',
    fases: [
      { numero: 1, titulo: 'Fase 1: Lei do Banco Nacional de Angola', descricao: 'Lei n.º 24/21 de autonomia do BNA e política monetária.' },
      { numero: 2, titulo: 'Fase 2: Lei das Instituições Financeiras', descricao: 'Supervisão bancária, regulação prudencial e prevenção do branqueamento de capitais.' },
      { numero: 3, titulo: 'Fase 3: Economia Angolana & Mercados Financeiros', descricao: 'Operações cambiais, inflação e mercado de capitais (BODIVA).' },
      { numero: 4, titulo: 'Fase 4: Simulados de Macroeconomia & Direito Bancário', descricao: 'Simulados avançados para quadros técnicos do BNA.' }
    ],
    materiais: [
      {
        id: 'bna-01',
        fase: 1,
        faseNome: 'Fase 1: Lei do BNA',
        titulo: 'Lei Orgânica do Banco Nacional de Angola (Lei n.º 24/21)',
        descricao: 'Missão do BNA, estabilidade de preços e órgãos sociais.',
        tipo: 'legisla',
        duracaoHoras: 5,
        importancia: 'Essencial',
        xp: 250,
        status: 'concluido'
      },
      {
        id: 'bna-02',
        fase: 2,
        faseNome: 'Fase 2: Supervisão Bancária',
        titulo: 'Lei das Instituições Financeiras (Lei n.º 14/21)',
        descricao: 'Constituição de bancos, rácio de solvabilidade e regras de conduta.',
        tipo: 'legisla',
        duracaoHoras: 6,
        importancia: 'Essencial',
        xp: 280,
        status: 'em_progresso'
      },
      {
        id: 'bna-03',
        fase: 3,
        faseNome: 'Fase 3: Economia & Mercados',
        titulo: 'Aviso de Operações Cambiais e Mercado Financeiro',
        descricao: 'Regime cambial, reservas internacionais e BODIVA.',
        tipo: 'resumo',
        duracaoHoras: 4,
        importancia: 'Importante',
        xp: 200,
        status: 'pendente'
      },
      {
        id: 'bna-04',
        fase: 4,
        faseNome: 'Fase 4: Simulados Avançados',
        titulo: 'Simulado Técnico Banco Nacional de Angola',
        descricao: 'Exame modelo BNA com foco em regulação e macroeconomia.',
        tipo: 'simulado',
        duracaoHoras: 3,
        importancia: 'Essencial',
        xp: 350,
        status: 'pendente'
      }
    ]
  }
];

interface StudyRoadmapProps {
  activeContestId?: string;
  onContestSelect?: (contestId: string) => void;
}

export default function StudyRoadmap({ activeContestId = 'minint', onContestSelect }: StudyRoadmapProps) {
  const router = useRouter();
  
  const [selectedContestId, setSelectedContestId] = useState<string>(activeContestId);
  const [filterFase, setFilterFase] = useState<number>(0); // 0 = todas
  const [filterStatus, setFilterStatus] = useState<'todos' | 'pendente' | 'em_progresso' | 'concluido'>('todos');
  const [filterTipo, setFilterTipo] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddCustomModal, setShowAddCustomModal] = useState<boolean>(false);

  // Custom added materials state per contest
  const [customMaterials, setCustomMaterials] = useState<Record<string, RoadmapMaterial[]>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_custom_roadmap_materials');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Erro ao ler custom materials:', e);
        }
      }
    }
    return {};
  });

  // User material progress status mapping state
  const [materialStatusMap, setMaterialStatusMap] = useState<Record<string, 'pendente' | 'em_progresso' | 'concluido'>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_roadmap_status_map');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return {};
  });

  const [prevActiveId, setPrevActiveId] = useState(activeContestId);
  if (activeContestId && activeContestId !== prevActiveId) {
    setPrevActiveId(activeContestId);
    setSelectedContestId(activeContestId);
  }

  // Persist custom materials
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_custom_roadmap_materials', JSON.stringify(customMaterials));
    }
  }, [customMaterials]);

  // Persist status map
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_roadmap_status_map', JSON.stringify(materialStatusMap));
    }
  }, [materialStatusMap]);

  const currentContest = contestRoadmaps.find(c => c.id === selectedContestId) || contestRoadmaps[0];

  // Combine default contest materials with user custom materials
  const allCurrentMaterials: RoadmapMaterial[] = [
    ...currentContest.materiais,
    ...(customMaterials[selectedContestId] || [])
  ].map(mat => {
    const overrideStatus = materialStatusMap[mat.id];
    return overrideStatus ? { ...mat, status: overrideStatus } : mat;
  });

  // Handle contest switch
  const handleSwitchContest = (contestId: string) => {
    setSelectedContestId(contestId);
    if (onContestSelect) {
      onContestSelect(contestId);
    }
  };

  // Toggle material status
  const handleToggleStatus = (id: string, currentStatus: 'pendente' | 'em_progresso' | 'concluido') => {
    let nextStatus: 'pendente' | 'em_progresso' | 'concluido' = 'em_progresso';
    if (currentStatus === 'pendente') {
      nextStatus = 'em_progresso';
    } else if (currentStatus === 'em_progresso') {
      nextStatus = 'concluido';
    } else {
      nextStatus = 'pendente';
    }

    setMaterialStatusMap(prev => ({
      ...prev,
      [id]: nextStatus
    }));
  };

  // Metrics calculations
  const totalMaterialsCount = allCurrentMaterials.length;
  const completedCount = allCurrentMaterials.filter(m => m.status === 'concluido').length;
  const roadmapPct = totalMaterialsCount > 0 ? Math.round((completedCount / totalMaterialsCount) * 100) : 0;

  const totalHoursNeeded = allCurrentMaterials.reduce((acc, m) => acc + m.duracaoHoras, 0);
  const completedHours = allCurrentMaterials
    .filter(m => m.status === 'concluido')
    .reduce((acc, m) => acc + m.duracaoHoras, 0);
  const inProgressHours = allCurrentMaterials
    .filter(m => m.status === 'em_progresso')
    .reduce((acc, m) => acc + (m.duracaoHoras * 0.5), 0);
  
  const totalEarnedXp = allCurrentMaterials
    .filter(m => m.status === 'concluido')
    .reduce((acc, m) => acc + m.xp, 0);

  // Filter materials list
  const filteredMaterials = allCurrentMaterials.filter(item => {
    if (filterFase !== 0 && item.fase !== filterFase) return false;
    if (filterStatus !== 'todos' && item.status !== filterStatus) return false;
    if (filterTipo !== 'todos' && item.tipo !== filterTipo) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return item.titulo.toLowerCase().includes(q) || item.descricao.toLowerCase().includes(q);
    }
    return true;
  });

  // Modal form states
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newFase, setNewFase] = useState(1);
  const [newTipo, setNewTipo] = useState<'legisla' | 'exercicio' | 'simulado' | 'resumo' | 'audio'>('legisla');
  const [newHours, setNewHours] = useState(2);
  const [newImp, setNewImp] = useState<'Essencial' | 'Importante' | 'Complementar'>('Importante');

  const handleAddCustomMaterial = () => {
    if (!newTitle.trim()) return;
    const randomId = typeof window !== 'undefined' && window.crypto?.randomUUID ? window.crypto.randomUUID() : 'mat-custom';
    const newMat: RoadmapMaterial = {
      id: `custom-${randomId}`,
      fase: newFase,
      faseNome: `Fase ${newFase}: ${currentContest.fases.find(f => f.numero === newFase)?.titulo || 'Módulo Específico'}`,
      titulo: newTitle.trim(),
      descricao: newDesc.trim() || 'Material de estudo adicionado pelo candidato.',
      tipo: newTipo,
      duracaoHoras: newHours,
      importancia: newImp,
      xp: 150,
      status: 'pendente'
    };

    setCustomMaterials(prev => ({
      ...prev,
      [selectedContestId]: [...(prev[selectedContestId] || []), newMat]
    }));

    setNewTitle('');
    setNewDesc('');
    setShowAddCustomModal(false);
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case 'legisla': return { label: 'E-Book / Legislação', icon: <BookOpen size={12} />, bg: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' };
      case 'exercicio': return { label: 'Exercícios Práticos', icon: <ListTodo size={12} />, bg: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20' };
      case 'simulado': return { label: 'Simulado Temático', icon: <Award size={12} />, bg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20' };
      case 'resumo': return { label: 'Resumo / Ficha', icon: <FileText size={12} />, bg: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20' };
      case 'audio': return { label: 'Áudio & Reflexão', icon: <Sparkles size={12} />, bg: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20' };
      default: return { label: 'Material de Leitura', icon: <Bookmark size={12} />, bg: 'bg-muted text-muted-foreground border-border' };
    }
  };

  return (
    <div id="study-roadmap-container" className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-card space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-800 text-sm">
              🗺️
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-800 text-foreground text-lg sm:text-xl tracking-tight">Roteiro de Estudos Guiado</h3>
                <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  <Compass size={11} strokeWidth={2.5} /> Plano Estratégico
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Programa recomendado e sequencial de materiais para o concurso escolhido.
              </p>
            </div>
          </div>
        </div>

        {/* Contest Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {contestRoadmaps.map((c) => {
            const isSelected = c.id === selectedContestId;
            return (
              <button
                key={c.id}
                onClick={() => handleSwitchContest(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-700 transition-all cursor-pointer whitespace-nowrap border ${
                  isSelected
                    ? 'shadow-sm text-foreground'
                    : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
                style={isSelected ? { backgroundColor: c.bgLight, borderColor: c.borderColor, color: c.textColor } : {}}
              >
                <span className="text-sm">{c.icon}</span>
                <span>{c.sigla}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Contest Banner & Roadmap Hero */}
      <div
        className="rounded-2xl border p-5 relative overflow-hidden transition-all duration-300"
        style={{ /* backgroundColor: currentContest.bgLight ,*/ borderColor: currentContest.borderColor }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[10px] font-800 uppercase tracking-widest px-2.5 py-0.5 rounded-md border"
                style={{ backgroundColor: currentContest.color + '15', borderColor: currentContest.borderColor, color: currentContest.color }}
              >
                Concurso Selecionado
              </span>
              <span className="text-xs font-600 text-muted-foreground">
                {currentContest.ministerio}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-800 tracking-tight" style={{ color: currentContest.textColor }}>
              {currentContest.icon} {currentContest.nome} ({currentContest.sigla})
            </h2>

            <p className="text-xs sm:text-sm font-500 leading-relaxed" style={{ color: currentContest.textColor + 'DD' }}>
              {currentContest.descricaoRoadmap}
            </p>

            <div className="flex items-center gap-4 pt-1 flex-wrap text-xs font-600" style={{ color: currentContest.textColor }}>
              <div className="flex items-center gap-1.5">
                <Clock size={13} />
                <span>{currentContest.diasRestantes} dias até o exame ({currentContest.dataExame})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Target size={13} />
                <span>Meta Estimada: {currentContest.horasTotaisRecomendadas}h de leitura</span>
              </div>
            </div>
          </div>

          {/* Quick Circular Progress / XP Badge */}
          <div className="flex items-center gap-4 bg-card/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm self-start md:self-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-muted/40"
                  fill="transparent"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke={currentContest.color}
                  strokeWidth="5"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 - (163.36 * roadmapPct) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-sm font-800 text-foreground">{roadmapPct}%</span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-700 text-foreground">Conclusão do Roteiro</p>
              <p className="text-[11px] text-muted-foreground font-500">
                {completedCount} de {totalMaterialsCount} módulos concluídos
              </p>
              <div className="flex items-center gap-1 text-[11px] font-700 text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-md w-fit">
                <Zap size={10} className="fill-amber-500" />
                <span>+{totalEarnedXp} XP Acumulados</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Phase Pipeline / Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-700 uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Layers size={13} className="text-primary" />
            <span>Fases Estratégicas da Preparação ({currentContest.fases.length} Etapas)</span>
          </h4>
          <span className="text-xs text-muted-foreground font-500">
            Horas concluídas: <strong className="text-foreground font-700">{Math.round(completedHours + inProgressHours)}h</strong> / {totalHoursNeeded}h
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {currentContest.fases.map((fase) => {
            const phaseMats = allCurrentMaterials.filter(m => m.fase === fase.numero);
            const phaseDone = phaseMats.filter(m => m.status === 'concluido').length;
            const phaseTotal = phaseMats.length;
            const phasePct = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;
            const isActiveFilter = filterFase === fase.numero;

            return (
              <button
                key={`fase-card-${fase.numero}`}
                onClick={() => setFilterFase(isActiveFilter ? 0 : fase.numero)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between space-y-3 ${
                  isActiveFilter
                    ? 'border-primary ring-2 ring-primary/20 bg-primary/5 shadow-sm'
                    : phasePct === 100
                    ? 'border-green-500/30 bg-green-500/5 hover:border-green-500/50'
                    : 'border-border bg-card hover:bg-muted/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className={`text-[10px] font-800 px-2 py-0.5 rounded-md uppercase tracking-wider ${
                      phasePct === 100 ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                    }`}>
                      Etapa {fase.numero}
                    </span>
                    {phasePct === 100 && (
                      <CheckCircle2 size={14} className="text-green-600" />
                    )}
                  </div>
                  <h5 className="text-xs font-700 text-foreground leading-snug line-clamp-1">
                    {fase.titulo.split(':')[1] || fase.titulo}
                  </h5>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-normal font-500">
                    {fase.descricao}
                  </p>
                </div>

                <div className="space-y-1 pt-1 border-t border-border/40">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-muted-foreground font-500">{phaseDone}/{phaseTotal} módulos</span>
                    <span className="font-700 text-foreground">{phasePct}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        phasePct === 100 ? 'bg-green-600' : 'bg-primary'
                      }`}
                      style={{ width: `${phasePct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar leis, temas ou módulos no roteiro..."
              className="w-full pl-9 pr-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-600 text-muted-foreground hover:text-foreground px-2 py-1"
            >
              Limpar
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Phase Filter Pill */}
          <select
            value={filterFase}
            onChange={(e) => setFilterFase(Number(e.target.value))}
            className="px-3 py-2 bg-card border border-border rounded-xl text-xs font-600 text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value={0}>Todas as Fases ({currentContest.fases.length})</option>
            {currentContest.fases.map(f => (
              <option key={`opt-fase-${f.numero}`} value={f.numero}>
                Fase {f.numero}: {f.titulo.split(':')[1] || f.titulo}
              </option>
            ))}
          </select>

          {/* Status Filter Pill */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'todos' | 'pendente' | 'em_progresso' | 'concluido')}
            className="px-3 py-2 bg-card border border-border rounded-xl text-xs font-600 text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="todos">Todos os Estados</option>
            <option value="pendente">Pendentes</option>
            <option value="em_progresso">Em Progresso</option>
            <option value="concluido">Concluídos</option>
          </select>

          <button
            onClick={() => setShowAddCustomModal(true)}
            className="flex items-center justify-center gap-1.5 bg-primary text-primary-foreground hover:opacity-90 px-3.5 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer shadow-sm active:scale-95 whitespace-nowrap"
          >
            <Plus size={13} />
            Adicionar Material
          </button>
        </div>
      </div>

      {/* Materials List Grid */}
      <div className="space-y-3">
        {filteredMaterials.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-border rounded-2xl p-6 bg-muted/20">
            <GraduationCap size={28} className="mx-auto text-muted-foreground opacity-60 mb-2" />
            <p className="text-xs sm:text-sm font-600 text-foreground">Nenhum material de estudo encontrado.</p>
            <p className="text-xs text-muted-foreground mt-1">Tente ajustar os filtros ou pesquisar por outro termo.</p>
            <button
              onClick={() => {
                setFilterFase(0);
                setFilterStatus('todos');
                setFilterTipo('todos');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-700 text-primary hover:underline cursor-pointer"
            >
              Resetar todos os filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredMaterials.map((material) => {
              const tipoBadge = getTipoLabel(material.tipo);
              const isConcluido = material.status === 'concluido';
              const isEmProgresso = material.status === 'em_progresso';

              return (
                <div
                  key={material.id}
                  className={`group border rounded-2xl p-4 bg-card transition-all relative flex flex-col justify-between space-y-3 ${
                    isConcluido
                      ? 'border-green-500/20 bg-green-500/2 opacity-95'
                      : isEmProgresso
                      ? 'border-primary/40 ring-1 ring-primary/10 shadow-sm'
                      : 'border-border hover:border-border/80'
                  }`}
                >
                  <div className="space-y-2">
                    {/* Top Row Badges */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-md text-[10px] font-700 ${tipoBadge.bg}`}>
                          {tipoBadge.icon}
                          <span>{tipoBadge.label}</span>
                        </span>

                        <span className="text-[10px] font-600 text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                          Fase {material.fase}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] font-800 px-2 py-0.5 rounded-md ${
                          material.importancia === 'Essencial' ? 'bg-red-500/10 text-red-600 border border-red-500/20' :
                          material.importancia === 'Importante' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {material.importancia}
                        </span>
                        <span className="text-[10px] font-700 text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                          <Zap size={9} fill="currentColor" />+{material.xp} XP
                        </span>
                      </div>
                    </div>

                    {/* Title and Description */}
                    <div>
                      <h4 className={`text-sm font-700 text-foreground leading-snug ${isConcluido ? 'line-through text-muted-foreground' : ''}`}>
                        {material.titulo}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1 font-500 leading-relaxed line-clamp-2">
                        {material.descricao}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Status Control Bar */}
                  <div className="pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-500">
                      <Clock size={12} />
                      <span>Est. {material.duracaoHoras}h</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status Toggle Button */}
                      <button
                        onClick={() => handleToggleStatus(material.id, material.status)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-700 transition-all cursor-pointer border ${
                          isConcluido
                            ? 'bg-green-600 text-white border-green-600 hover:bg-green-700'
                            : isEmProgresso
                            ? 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600'
                            : 'bg-muted border-border text-muted-foreground hover:text-foreground'
                        }`}
                        title="Clique para alterar o estado de conclusão do material"
                      >
                        {isConcluido ? (
                          <>
                            <Check size={12} />
                            <span>Concluído</span>
                          </>
                        ) : isEmProgresso ? (
                          <>
                            <Clock size={12} />
                            <span>Em Progresso</span>
                          </>
                        ) : (
                          <>
                            <Target size={12} />
                            <span>Pendente</span>
                          </>
                        )}
                      </button>

                      {/* Primary Action Button */}
                      <button
                        onClick={() => router.push('/smart-reader-interface')}
                        className="flex items-center gap-1 bg-primary text-primary-foreground hover:opacity-90 text-xs font-700 px-3 py-1.5 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
                        title="Acessar material no Leitor Inteligente"
                      >
                        <span>Estudar</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for adding custom study material */}
      {showAddCustomModal && (
        <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-800 text-foreground text-base flex items-center gap-2">
                <Plus size={16} className="text-primary" />
                Adicionar Material Personalizado
              </h3>
              <button
                onClick={() => setShowAddCustomModal(false)}
                className="text-muted-foreground hover:text-foreground text-xs font-700 px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-700 text-foreground block mb-1">Título do Material / Norma</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Regulamento de Avaliação de Desempenho..."
                  className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-xs font-700 text-foreground block mb-1">Descrição Breve</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Resumo dos objetivos e matérias focadas neste item..."
                  className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground h-20 resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-700 text-foreground block mb-1">Fase Estratégica</label>
                  <select
                    value={newFase}
                    onChange={(e) => setNewFase(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground"
                  >
                    {currentContest.fases.map(f => (
                      <option key={`m-fase-${f.numero}`} value={f.numero}>
                        Etapa {f.numero}: {f.titulo.split(':')[1] || f.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-700 text-foreground block mb-1">Tipo de Conteúdo</label>
                  <select
                    value={newTipo}
                    onChange={(e) => setNewTipo(e.target.value as 'legisla' | 'exercicio' | 'simulado' | 'resumo' | 'audio')}
                    className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground"
                  >
                    <option value="legisla">Legislação / E-book</option>
                    <option value="exercicio">Exercícios Práticos</option>
                    <option value="simulado">Simulado Temático</option>
                    <option value="resumo">Resumo / Ficha</option>
                    <option value="audio">Áudio / Voz</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-700 text-foreground block mb-1">Estimativa (Horas)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newHours}
                    onChange={(e) => setNewHours(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground"
                  />
                </div>

                <div>
                  <label className="text-xs font-700 text-foreground block mb-1">Importância</label>
                  <select
                    value={newImp}
                    onChange={(e) => setNewImp(e.target.value as 'Essencial' | 'Importante' | 'Complementar')}
                    className="w-full px-3 py-2 bg-muted/40 border border-border rounded-xl text-xs text-foreground"
                  >
                    <option value="Essencial">Essencial</option>
                    <option value="Importante">Importante</option>
                    <option value="Complementar">Complementar</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <button
                onClick={() => setShowAddCustomModal(false)}
                className="px-4 py-2 text-xs font-700 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddCustomMaterial}
                disabled={!newTitle.trim()}
                className="px-4 py-2 bg-primary text-primary-foreground font-700 text-xs rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                Adicionar ao Roteiro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
