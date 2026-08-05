'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trophy, CheckCircle2, XCircle, ChevronDown, Filter, BarChart3, Star, RotateCcw, Calendar, BookOpen, TrendingUp, TrendingDown, Minus,  } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';

interface QuizQuestion {
  pergunta: string;
  opcaoEscolhida: string;
  opcaoCorreta: string;
  correta: boolean;
  explicacao: string;
}

interface QuizResult {
  id: string;
  capitulo: string;
  disciplina: string;
  concurso: string;
  concursoSigla: string;
  concursoColor: string;
  score: number;
  total: number;
  data: string;
  dataISO: string;
  passed: boolean;
  duracao: string;
  perguntas: QuizQuestion[];
}

const allQuizResults: QuizResult[] = [
  {
    id: 'qr-01',
    capitulo: 'Cap. 3 — Princípios da Função Pública',
    disciplina: 'Direito Administrativo',
    concurso: 'Ministério do Interior',
    concursoSigla: 'MININT',
    concursoColor: '#B91C1C',
    score: 4,
    total: 4,
    data: '24 Jul 2026',
    dataISO: '2026-07-24',
    passed: true,
    duracao: '3min 42s',
    perguntas: [
      {
        pergunta: 'Qual é o principal fundamento do direito à remuneração?',
        opcaoEscolhida: 'A contrapartida do trabalho efectivamente prestado',
        opcaoCorreta: 'A contrapartida do trabalho efectivamente prestado',
        correta: true,
        explicacao: 'A remuneração constitui a contrapartida do trabalho efectivamente prestado.',
      },
      {
        pergunta: 'O dever de sigilo profissional cessa quando:',
        opcaoEscolhida: 'A informação já é do domínio público',
        opcaoCorreta: 'A informação já é do domínio público',
        correta: true,
        explicacao: 'O sigilo abrange factos que não sejam do domínio público.',
      },
      {
        pergunta: 'Em que situação o regime de incompatibilidades NÃO impede o funcionário?',
        opcaoEscolhida: 'Quando a lei prevê excepção expressa para o caso',
        opcaoCorreta: 'Quando a lei prevê excepção expressa para o caso',
        correta: true,
        explicacao: 'A lei estabelece incompatibilidades gerais, mas prevê excepções legalmente expressas.',
      },
      {
        pergunta: 'O dever de assiduidade inclui qual obrigação?',
        opcaoEscolhida: 'Justificar as faltas nos prazos e termos legais',
        opcaoCorreta: 'Justificar as faltas nos prazos e termos legais',
        correta: true,
        explicacao: 'O dever de assiduidade inclui comparecer regularmente e justificar faltas.',
      },
    ],
  },
  {
    id: 'qr-02',
    capitulo: 'Cap. 2 — Estrutura Orgânica do Estado Angolano',
    disciplina: 'Direito Constitucional',
    concurso: 'Ministério do Interior',
    concursoSigla: 'MININT',
    concursoColor: '#B91C1C',
    score: 3,
    total: 4,
    data: '23 Jul 2026',
    dataISO: '2026-07-23',
    passed: true,
    duracao: '4min 15s',
    perguntas: [
      {
        pergunta: 'Qual é o órgão máximo do poder executivo em Angola?',
        opcaoEscolhida: 'O Presidente da República',
        opcaoCorreta: 'O Presidente da República',
        correta: true,
        explicacao: 'O Presidente da República é o Chefe de Estado e do Governo em Angola.',
      },
      {
        pergunta: 'Quantas províncias tem Angola?',
        opcaoEscolhida: '16 províncias',
        opcaoCorreta: '18 províncias',
        correta: false,
        explicacao: 'Angola é dividida em 18 províncias desde a reorganização administrativa.',
      },
      {
        pergunta: 'O poder legislativo em Angola é exercido por:',
        opcaoEscolhida: 'A Assembleia Nacional',
        opcaoCorreta: 'A Assembleia Nacional',
        correta: true,
        explicacao: 'A Assembleia Nacional é o órgão legislativo da República de Angola.',
      },
      {
        pergunta: 'O Tribunal Constitucional tem como função principal:',
        opcaoEscolhida: 'Fiscalizar a constitucionalidade das leis',
        opcaoCorreta: 'Fiscalizar a constitucionalidade das leis',
        correta: true,
        explicacao: 'O Tribunal Constitucional é o órgão supremo de fiscalização da constitucionalidade.',
      },
    ],
  },
  {
    id: 'qr-03',
    capitulo: 'Cap. 1 — Introdução à Administração Pública',
    disciplina: 'Direito Administrativo',
    concurso: 'Ministério do Interior',
    concursoSigla: 'MININT',
    concursoColor: '#B91C1C',
    score: 2,
    total: 4,
    data: '22 Jul 2026',
    dataISO: '2026-07-22',
    passed: false,
    duracao: '5min 02s',
    perguntas: [
      {
        pergunta: 'O princípio da legalidade na Administração Pública significa:',
        opcaoEscolhida: 'A administração pode agir livremente',
        opcaoCorreta: 'A administração só pode agir com base na lei',
        correta: false,
        explicacao: 'O princípio da legalidade impõe que toda a actuação administrativa tenha fundamento legal.',
      },
      {
        pergunta: 'O princípio da imparcialidade exige que o funcionário:',
        opcaoEscolhida: 'Trate todos os cidadãos de forma igual e sem favoritismos',
        opcaoCorreta: 'Trate todos os cidadãos de forma igual e sem favoritismos',
        correta: true,
        explicacao: 'A imparcialidade proíbe discriminações e favoritismos na actuação administrativa.',
      },
      {
        pergunta: 'A hierarquia administrativa implica:',
        opcaoEscolhida: 'Que os superiores podem dar ordens aos subordinados',
        opcaoCorreta: 'Que os superiores podem dar ordens aos subordinados',
        correta: true,
        explicacao: 'A hierarquia cria uma relação de subordinação entre superiores e inferiores hierárquicos.',
      },
      {
        pergunta: 'O princípio da proporcionalidade exige que as medidas administrativas sejam:',
        opcaoEscolhida: 'As mais severas possíveis',
        opcaoCorreta: 'Adequadas, necessárias e proporcionais ao fim visado',
        correta: false,
        explicacao: 'A proporcionalidade exige que as medidas não excedam o necessário para atingir o objectivo.',
      },
    ],
  },
  {
    id: 'qr-04',
    capitulo: 'Cap. 1 — Anatomia e Fisiologia Básica',
    disciplina: 'Ciências da Saúde',
    concurso: 'Ministério da Saúde',
    concursoSigla: 'MINSA',
    concursoColor: '#15803D',
    score: 5,
    total: 5,
    data: '20 Jul 2026',
    dataISO: '2026-07-20',
    passed: true,
    duracao: '6min 18s',
    perguntas: [
      {
        pergunta: 'Qual é a função principal do sistema circulatório?',
        opcaoEscolhida: 'Transportar oxigénio e nutrientes pelo organismo',
        opcaoCorreta: 'Transportar oxigénio e nutrientes pelo organismo',
        correta: true,
        explicacao: 'O sistema circulatório é responsável pelo transporte de substâncias vitais pelo corpo.',
      },
      {
        pergunta: 'O coração humano possui quantas câmaras?',
        opcaoEscolhida: '4 câmaras',
        opcaoCorreta: '4 câmaras',
        correta: true,
        explicacao: 'O coração tem 4 câmaras: 2 aurículas e 2 ventrículos.',
      },
      {
        pergunta: 'Qual é o órgão responsável pela filtração do sangue?',
        opcaoEscolhida: 'Os rins',
        opcaoCorreta: 'Os rins',
        correta: true,
        explicacao: 'Os rins filtram o sangue e produzem urina para eliminar resíduos.',
      },
      {
        pergunta: 'O sistema nervoso central é composto por:',
        opcaoEscolhida: 'Encéfalo e medula espinal',
        opcaoCorreta: 'Encéfalo e medula espinal',
        correta: true,
        explicacao: 'O SNC é formado pelo encéfalo (cérebro, cerebelo e tronco) e medula espinal.',
      },
      {
        pergunta: 'A pressão arterial normal em adultos é aproximadamente:',
        opcaoEscolhida: '120/80 mmHg',
        opcaoCorreta: '120/80 mmHg',
        correta: true,
        explicacao: 'A pressão arterial normal é de 120 mmHg sistólica e 80 mmHg diastólica.',
      },
    ],
  },
  {
    id: 'qr-05',
    capitulo: 'Cap. 2 — Legislação Tributária Angolana',
    disciplina: 'Direito Fiscal',
    concurso: 'Autoridade Geral Tributária',
    concursoSigla: 'AGT',
    concursoColor: '#B45309',
    score: 3,
    total: 5,
    data: '18 Jul 2026',
    dataISO: '2026-07-18',
    passed: false,
    duracao: '7min 45s',
    perguntas: [
      {
        pergunta: 'O Imposto Industrial incide sobre:',
        opcaoEscolhida: 'Os rendimentos das actividades comerciais e industriais',
        opcaoCorreta: 'Os rendimentos das actividades comerciais e industriais',
        correta: true,
        explicacao: 'O Imposto Industrial tributa os lucros das empresas e actividades económicas.',
      },
      {
        pergunta: 'O IVA em Angola tem uma taxa geral de:',
        opcaoEscolhida: '14%',
        opcaoCorreta: '14%',
        correta: true,
        explicacao: 'A taxa geral do IVA em Angola é de 14% sobre o valor acrescentado.',
      },
      {
        pergunta: 'A AGT foi criada para substituir:',
        opcaoEscolhida: 'O Ministério das Finanças',
        opcaoCorreta: 'A DNID e a DNCI',
        correta: false,
        explicacao: 'A AGT foi criada para substituir a Direcção Nacional de Impostos e Direcção Nacional de Contribuições.',
      },
      {
        pergunta: 'O prazo de prescrição das dívidas fiscais em Angola é de:',
        opcaoEscolhida: '5 anos',
        opcaoCorreta: '10 anos',
        correta: false,
        explicacao: 'As dívidas fiscais prescrevem em 10 anos contados a partir da data de constituição.',
      },
      {
        pergunta: 'O Imposto sobre o Rendimento do Trabalho (IRT) é retido na fonte por:',
        opcaoEscolhida: 'A entidade empregadora',
        opcaoCorreta: 'A entidade empregadora',
        correta: true,
        explicacao: 'O IRT é retido mensalmente pela entidade empregadora antes do pagamento do salário.',
      },
    ],
  },
];

const concursos = ['Todos', ...Array.from(new Set(allQuizResults.map((r) => r.concursoSigla)))];
const disciplinas = ['Todas', ...Array.from(new Set(allQuizResults.map((r) => r.disciplina)))];

export default function QuizHistoryClient() {
  const router = useRouter();
  const [activeContestId, setActiveContestId] = useState<string | null>(null);
  const [filterConcurso, setFilterConcurso] = useState('Todos');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_active_contest');
      if (saved) {
        setActiveContestId(saved);
        // Map contest ID to sigla for default filter
        const siglaMap: Record<string, string> = {
          minint: 'MININT',
          med: 'MED',
          minsa: 'MINSA',
          agt: 'AGT',
          inss: 'INSS',
          bna: 'BNA',
          tribunal: 'Tribunal',
          inefop: 'INEFOP',
        };
        if (siglaMap[saved]) {
          setFilterConcurso(siglaMap[saved]);
        }
      }
    }
  }, []);
  const [filterDisciplina, setFilterDisciplina] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'aprovado' | 'reprovado'>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return allQuizResults.filter((r) => {
      const matchConcurso = filterConcurso === 'Todos' || r.concursoSigla === filterConcurso;
      const matchDisciplina = filterDisciplina === 'Todas' || r.disciplina === filterDisciplina;
      const matchStatus =
        filterStatus === 'todos' ||
        (filterStatus === 'aprovado' && r.passed) ||
        (filterStatus === 'reprovado' && !r.passed);
      return matchConcurso && matchDisciplina && matchStatus;
    });
  }, [filterConcurso, filterDisciplina, filterStatus]);

  const totalScore = filtered.reduce((acc, r) => acc + r.score, 0);
  const totalQuestions = filtered.reduce((acc, r) => acc + r.total, 0);
  const overallPct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const passedCount = filtered.filter((r) => r.passed).length;

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  const activeFiltersCount = [
    filterConcurso !== 'Todos',
    filterDisciplina !== 'Todas',
    filterStatus !== 'todos',
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-card">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/student-hub')}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
              aria-label="Voltar ao painel"
            >
              <ArrowLeft size={18} className="text-foreground" />
            </button>
            <AppLogo size={28} onClick={() => router.push('/')} />
            <div className="hidden sm:block">
              <h1 className="font-display text-sm font-700 text-foreground leading-none">Histórico de Quizzes</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Todos os resultados dos capítulos</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 text-sm font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                showFilters || activeFiltersCount > 0
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-foreground hover:bg-muted'
              }`}
            >
              <Filter size={14} />
              <span className="hidden sm:inline">Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-white text-primary text-xs font-800 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 xl:px-12 py-6 space-y-6">

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-card border border-border rounded-[8px] p-5 shadow-card animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Concurso filter */}
              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Concurso
                </label>
                <div className="flex flex-wrap gap-2">
                  {concursos.map((c) => (
                    <button
                      key={c}
                      onClick={() => setFilterConcurso(c)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                        filterConcurso === c
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Disciplina filter */}
              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Disciplina
                </label>
                <div className="flex flex-wrap gap-2">
                  {disciplinas.map((d) => (
                    <button
                      key={d}
                      onClick={() => setFilterDisciplina(d)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                        filterDisciplina === d
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status filter */}
              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Resultado
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['todos', 'aprovado', 'reprovado'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors capitalize ${
                        filterStatus === s
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {s === 'todos' ? 'Todos' : s === 'aprovado' ? 'Aprovado' : 'Reprovado'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={() => { setFilterConcurso('Todos'); setFilterDisciplina('Todas'); setFilterStatus('todos'); }}
                className="mt-4 text-xs font-600 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <XCircle size={12} />
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-card border border-border rounded-[8px] p-4 shadow-card">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center mb-2">
              <BarChart3 size={15} className="text-blue-600" />
            </div>
            <p className="text-2xl font-800 text-foreground">{filtered.length}</p>
            <p className="text-xs text-muted-foreground font-500 mt-0.5">Quizzes realizados</p>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 shadow-card">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center mb-2">
              <Trophy size={15} className="text-green-600" />
            </div>
            <p className="text-2xl font-800 text-foreground">{passedCount}</p>
            <p className="text-xs text-muted-foreground font-500 mt-0.5">Aprovações</p>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 shadow-card">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center mb-2">
              <Star size={15} className="text-amber-600" />
            </div>
            <p className="text-2xl font-800 text-foreground">{overallPct}%</p>
            <p className="text-xs text-muted-foreground font-500 mt-0.5">Média geral</p>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 shadow-card">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mb-2">
              <BookOpen size={15} className="text-purple-600" />
            </div>
            <p className="text-2xl font-800 text-foreground">{totalScore}/{totalQuestions}</p>
            <p className="text-xs text-muted-foreground font-500 mt-0.5">Respostas certas</p>
          </div>
        </div>

        {/* Results List */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-card border border-border rounded-[8px] p-12 text-center shadow-card">
              <div className="w-14 h-14 rounded-[8px] bg-muted flex items-center justify-center mx-auto mb-4">
                <BarChart3 size={24} className="text-muted-foreground" />
              </div>
              <p className="font-700 text-foreground mb-1">Nenhum resultado encontrado</p>
              <p className="text-sm text-muted-foreground">Tente ajustar os filtros aplicados.</p>
            </div>
          ) : (
            filtered.map((result) => {
              const pct = Math.round((result.score / result.total) * 100);
              const isExpanded = expandedId === result.id;

              return (
                <div
                  key={result.id}
                  className="bg-card border border-border rounded-[8px] shadow-card overflow-hidden transition-all duration-200"
                >
                  {/* Result Header Row */}
                  <button
                    onClick={() => toggleExpand(result.id)}
                    className="w-full text-left px-5 py-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Score Badge */}
                      <div
                        className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border ${
                          result.passed
                            ? 'bg-green-50 border-green-200' :'bg-red-50 border-red-200'
                        }`}
                      >
                        <span
                          className={`text-base font-800 leading-none ${
                            result.passed ? 'text-green-700' : 'text-red-600'
                          }`}
                        >
                          {result.score}/{result.total}
                        </span>
                        <span
                          className={`text-xs font-700 mt-0.5 ${
                            result.passed ? 'text-green-500' : 'text-red-400'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span
                            className="text-xs font-700 px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: result.concursoColor + '18',
                              color: result.concursoColor,
                            }}
                          >
                            {result.concursoSigla}
                          </span>
                          <span className="text-xs text-muted-foreground font-500">{result.disciplina}</span>
                        </div>
                        <p className="text-sm font-700 text-foreground truncate">{result.capitulo}</p>

                        {/* Progress bar */}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-[140px]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                result.passed ? 'bg-green-500' : 'bg-red-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            {result.passed ? (
                              <>
                                <TrendingUp size={11} className="text-green-500" />
                                <span className="text-xs font-600 text-green-600">Aprovado</span>
                              </>
                            ) : (
                              <>
                                <TrendingDown size={11} className="text-red-400" />
                                <span className="text-xs font-600 text-red-500">Reprovado</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Date + expand */}
                      <div className="flex-shrink-0 text-right flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar size={11} />
                          <span>{result.data}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{result.duracao}</div>
                        <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown size={16} className="text-muted-foreground" />
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Expanded Question Breakdown */}
                  {isExpanded && (
                    <div className="border-t border-border animate-slide-up">
                      <div className="px-5 py-3 bg-muted/30 flex items-center justify-between">
                        <span className="text-xs font-700 text-foreground uppercase tracking-wider">
                          Detalhes por Pergunta
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">
                            {result.perguntas.filter((p) => p.correta).length} certas ·{' '}
                            {result.perguntas.filter((p) => !p.correta).length} erradas
                          </span>
                        </div>
                      </div>

                      <div className="divide-y divide-border">
                        {result.perguntas.map((pergunta, idx) => (
                          <div key={`${result.id}-q-${idx}`} className="px-5 py-4">
                            <div className="flex items-start gap-3">
                              {/* Status icon */}
                              <div className="flex-shrink-0 mt-0.5">
                                {pergunta.correta ? (
                                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                                    <CheckCircle2 size={13} className="text-green-600" />
                                  </div>
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                                    <XCircle size={13} className="text-red-500" />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                {/* Question number + text */}
                                <p className="text-xs font-600 text-muted-foreground mb-1">
                                  Pergunta {idx + 1}
                                </p>
                                <p className="text-sm font-600 text-foreground leading-snug mb-3">
                                  {pergunta.pergunta}
                                </p>

                                {/* Answer comparison */}
                                <div className="space-y-2">
                                  <div
                                    className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs font-500 ${
                                      pergunta.correta
                                        ? 'bg-green-50 text-green-800' :'bg-red-50 text-red-700'
                                    }`}
                                  >
                                    <span className="font-700 flex-shrink-0 mt-0.5">
                                      {pergunta.correta ? '✓' : '✗'}
                                    </span>
                                    <div>
                                      <span className="font-700">
                                        {pergunta.correta ? 'Resposta correcta: ' : 'Respondeu: '}
                                      </span>
                                      {pergunta.opcaoEscolhida}
                                    </div>
                                  </div>

                                  {!pergunta.correta && (
                                    <div className="flex items-start gap-2 rounded-lg px-3 py-2 text-xs font-500 bg-green-50 text-green-800">
                                      <span className="font-700 flex-shrink-0 mt-0.5">✓</span>
                                      <div>
                                        <span className="font-700">Resposta correcta: </span>
                                        {pergunta.opcaoCorreta}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Explanation */}
                                {!pergunta.correta && (
                                  <div className="mt-2 flex items-start gap-2 rounded-lg px-3 py-2 bg-amber-50 border border-amber-100">
                                    <Minus size={12} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-800 font-500 leading-relaxed">
                                      {pergunta.explicacao}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer actions */}
                      <div className="px-5 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
                        <button
                          onClick={() => router.push('/smart-reader-interface')}
                          className="flex items-center gap-1.5 text-xs font-600 text-primary hover:opacity-80 transition-opacity"
                        >
                          <BookOpen size={13} />
                          Reler capítulo
                        </button>
                        {!result.passed && (
                          <button
                            onClick={() => router.push('/smart-reader-interface')}
                            className="flex items-center gap-1.5 text-xs font-700 text-white bg-primary px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
                          >
                            <RotateCcw size={12} />
                            Refazer quiz
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
