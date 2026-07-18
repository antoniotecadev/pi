'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Menu, X, Sun, Moon, Coffee, VolumeX, Play, Pause, Bookmark, BookmarkCheck, CheckCircle2, AlertCircle, ZoomIn, ZoomOut, Settings2, Home, CreditCard, BookOpen, Clock, Target,  } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ReaderQuiz from './ReaderQuiz';
import ProgressRing from './ProgressRing';

interface Chapter {
  id: string;
  numero: number;
  titulo: string;
  duracao: string;
  concluido: boolean;
  atual?: boolean;
  bloqueado?: boolean;
}

const chapters: Chapter[] = [
  { id: 'cap-01', numero: 1, titulo: 'Introdução à Administração Pública', duracao: '12 min', concluido: true },
  { id: 'cap-02', numero: 2, titulo: 'Estrutura Orgânica do Estado Angolano', duracao: '18 min', concluido: true },
  { id: 'cap-03', numero: 3, titulo: 'Princípios da Função Pública', duracao: '15 min', concluido: true },
  { id: 'cap-04', numero: 4, titulo: 'Direitos e Deveres do Funcionário Público', duracao: '22 min', concluido: false, atual: true },
  { id: 'cap-05', numero: 5, titulo: 'Regime Disciplinar e Sanções', duracao: '19 min', concluido: false },
  { id: 'cap-06', numero: 6, titulo: 'Recrutamento e Selecção de Pessoal', duracao: '16 min', concluido: false },
  { id: 'cap-07', numero: 7, titulo: 'Avaliação de Desempenho', duracao: '14 min', concluido: false },
  { id: 'cap-08', numero: 8, titulo: 'Progressão na Carreira', duracao: '11 min', concluido: false, bloqueado: true },
  { id: 'cap-09', numero: 9, titulo: 'Segurança Social dos Funcionários', duracao: '17 min', concluido: false, bloqueado: true },
  { id: 'cap-10', numero: 10, titulo: 'Legislação Complementar', duracao: '20 min', concluido: false, bloqueado: true },
];

type ThemeMode = 'day' | 'night' | 'sepia';
type FontFamily = 'sans' | 'serif' | 'dyslexic';

const chapterContent = `
O funcionário público angolano, no exercício das suas funções, é titular de um conjunto de direitos e deveres estabelecidos pela Lei Geral do Trabalho e pelo Estatuto Geral dos Funcionários e Agentes do Estado.

**I. DIREITOS FUNDAMENTAIS DO FUNCIONÁRIO PÚBLICO**

Os funcionários públicos têm garantidos, nos termos da lei, os seguintes direitos:

**1. Direito à Remuneração**
O funcionário público tem direito a receber uma remuneração condigna, correspondente à sua categoria profissional, grau e escalão em que se encontra posicionado, nos termos da tabela salarial em vigor. A remuneração constitui a contrapartida do trabalho efectivamente prestado e deve ser paga pontualmente na data prevista.

**2. Direito à Formação Profissional**
O Estado, enquanto entidade empregadora, tem a obrigação de promover e garantir a formação contínua dos seus funcionários, com vista à actualização e aperfeiçoamento das suas competências profissionais. Este direito inclui a frequência de cursos, seminários, workshops e outras acções de capacitação.

**3. Direito à Segurança, Higiene e Saúde no Trabalho**
Todos os funcionários têm direito a exercer as suas funções em condições que garantam a sua segurança, saúde física e psicológica. O empregador público tem a obrigação de adoptar as medidas necessárias de prevenção de riscos profissionais.

**4. Direito à Participação e Negociação Colectiva**
Os funcionários públicos têm o direito de se organizar em associações profissionais e sindicatos, participando activamente na negociação das condições de trabalho, nos termos previstos na legislação laboral angolana.

**II. DEVERES FUNDAMENTAIS DO FUNCIONÁRIO PÚBLICO**

Em contrapartida, o funcionário público está sujeito a deveres que decorrem da natureza especial da relação de emprego público:

**1. Dever de Lealdade**
O funcionário deve actuar com lealdade para com o Estado e as instituições, pautando a sua conduta pelo respeito pela Constituição e pela lei, e pelos princípios éticos que regem a função pública.

**2. Dever de Sigilo Profissional**
Os funcionários estão obrigados a guardar segredo sobre os factos e informações de que tomem conhecimento no exercício das suas funções e que não sejam do domínio público, mesmo após cessarem as suas funções.

**3. Dever de Assiduidade e Pontualidade**
O funcionário deve comparecer regularmente ao serviço, cumprir o horário de trabalho estabelecido e justificar as suas faltas nos prazos e termos legalmente previstos.

**4. Dever de Zelo e Eficiência**
O funcionário deve exercer as suas funções com dedicação, competência e eficiência, procurando sempre alcançar os melhores resultados com os recursos disponíveis.

**III. INCOMPATIBILIDADES E IMPEDIMENTOS**

A lei estabelece um regime de incompatibilidades destinado a garantir a imparcialidade, isenção e dedicação dos funcionários públicos ao serviço do Estado. Neste sentido:

- O exercício de funções públicas é, em regra, incompatível com o exercício de outras actividades profissionais remuneradas, salvo as excepções legalmente previstas.
- Os funcionários não podem participar em decisões que envolvam interesses próprios, dos seus familiares até ao terceiro grau ou de empresas em que detenham participação.
`;

export default function SmartReaderClient() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('day');
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState<FontFamily>('sans');
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState(1);
  const [bookmarked, setBookmarked] = useState(false);
  const [showAccessibility, setShowAccessibility] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const completedCount = chapters.filter((c) => c.concluido).length;
  const totalCount = chapters.length;

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    function handleScroll() {
      const { scrollTop, scrollHeight, clientHeight } = el!;
      const progress = Math.min(100, Math.round((scrollTop / (scrollHeight - clientHeight)) * 100));
      setReadingProgress(isNaN(progress) ? 0 : progress);
      if (progress >= 90) setShowQuiz(true);
    }
    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const themeClasses: Record<ThemeMode, string> = {
    day: 'bg-background text-foreground',
    night: 'dark bg-background text-foreground',
    sepia: 'theme-sepia bg-background text-foreground',
  };

  const fontFamilyClass: Record<FontFamily, string> = {
    sans: '',
    serif: 'font-serif-reading',
    dyslexic: 'font-dyslexic',
  };

  const speeds = [0.75, 1, 1.25, 1.5, 2];

  const paragraphs = chapterContent
    .trim()
    .split('\n\n')
    .filter(Boolean);

  function renderParagraph(text: string, idx: number) {
    if (text.startsWith('**') && text.endsWith('**') && !text.slice(2).includes('**')) {
      return (
        <h3
          key={`para-${idx}`}
          className="text-lg font-700 text-foreground mt-8 mb-3"
        >
          {text.replace(/\*\*/g, '')}
        </h3>
      );
    }
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={`para-${idx}`} className="mb-5 leading-8 text-foreground/90">
        {parts.map((part, pi) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={`part-${idx}-${pi}`} className="font-700 text-foreground">
                {part.replace(/\*\*/g, '')}
              </strong>
            );
          }
          if (part.startsWith('- ')) {
            return (
              <span key={`part-${idx}-${pi}`} className="block pl-4 border-l-2 border-border mb-2">
                {part.slice(2)}
              </span>
            );
          }
          return part;
        })}
      </p>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${themeClasses[theme]} transition-colors duration-300`}>
      {/* Top Nav */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-card">
        <div className="flex items-center h-14 px-3 sm:px-5 gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Abrir índice"
          >
            <Menu size={18} className="text-muted-foreground" />
          </button>

          <div className="flex items-center gap-2 mr-auto">
            <AppLogo size={28} onClick={() => router.push('/')} />
            <div className="hidden sm:block">
              <p className="text-xs text-muted-foreground leading-none">MININT · Direitos da Função Pública</p>
              <p className="text-sm font-600 text-foreground leading-tight truncate max-w-[220px]">
                Cap. 4 — Direitos e Deveres
              </p>
            </div>
          </div>

          {/* Reading progress */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${readingProgress}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-muted-foreground">{readingProgress}%</span>
          </div>

          <button
            onClick={() => setBookmarked(!bookmarked)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label={bookmarked ? 'Remover marcador' : 'Adicionar marcador'}
          >
            {bookmarked ? (
              <BookmarkCheck size={18} className="text-primary" />
            ) : (
              <Bookmark size={18} className="text-muted-foreground" />
            )}
          </button>

          <button
            onClick={() => setShowAccessibility(!showAccessibility)}
            className={`p-2 rounded-lg transition-colors ${showAccessibility ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'}`}
            aria-label="Ferramentas de acessibilidade"
          >
            <Settings2 size={18} />
          </button>

          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Início"
          >
            <Home size={18} className="text-muted-foreground" />
          </button>

          <button
            onClick={() => router.push('/student-hub')}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Meu Painel"
            title="Meu Painel"
          >
            <Target size={18} className="text-muted-foreground" />
          </button>

          <button
            onClick={() => router.push('/premium-access-payment-screen')}
            className="hidden sm:flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-600 px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            <CreditCard size={13} />
            Premium
          </button>
        </div>
      </header>

      {/* Accessibility Panel */}
      {showAccessibility && (
        <div className="fixed top-14 right-3 sm:right-5 z-50 w-72 bg-card border border-border rounded-2xl shadow-modal p-4 animate-scale-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-700 text-sm text-foreground">Ferramentas de Leitura</h3>
            <button
              onClick={() => setShowAccessibility(false)}
              className="p-1 rounded-lg hover:bg-muted transition-colors"
            >
              <X size={14} className="text-muted-foreground" />
            </button>
          </div>

          {/* Theme */}
          <div className="mb-4">
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">Tema</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'day', icon: <Sun size={14} />, label: 'Dia' },
                  { key: 'night', icon: <Moon size={14} />, label: 'Noite' },
                  { key: 'sepia', icon: <Coffee size={14} />, label: 'Sépia' },
                ] as const
              ).map((t) => (
                <button
                  key={`theme-${t.key}`}
                  onClick={() => setTheme(t.key)}
                  className={`flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-500 transition-all border ${
                    theme === t.key
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted text-muted-foreground border-transparent hover:border-border'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font size */}
          <div className="mb-4">
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">
              Tamanho do Texto — {fontSize}px
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFontSize(Math.max(12, fontSize - 1))}
                className="p-2 rounded-lg bg-muted hover:bg-border transition-colors"
                aria-label="Diminuir fonte"
              >
                <ZoomOut size={14} className="text-foreground" />
              </button>
              <div className="flex-1 h-1.5 bg-muted rounded-full relative">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${((fontSize - 12) / (24 - 12)) * 100}%` }}
                />
              </div>
              <button
                onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                className="p-2 rounded-lg bg-muted hover:bg-border transition-colors"
                aria-label="Aumentar fonte"
              >
                <ZoomIn size={14} className="text-foreground" />
              </button>
            </div>
          </div>

          {/* Font family */}
          <div className="mb-4">
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">Tipografia</p>
            <div className="space-y-1.5">
              {(
                [
                  { key: 'sans', label: 'Padrão (Sans-serif)', preview: 'Aa' },
                  { key: 'serif', label: 'Serifada (Leitura)', preview: 'Aa' },
                  { key: 'dyslexic', label: 'OpenDyslexic (Dislexia)', preview: 'Aa' },
                ] as const
              ).map((f) => (
                <button
                  key={`font-${f.key}`}
                  onClick={() => setFontFamily(f.key)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all border ${
                    fontFamily === f.key
                      ? 'bg-primary/10 border-primary text-primary' :'border-transparent hover:bg-muted text-foreground'
                  }`}
                >
                  <span className="font-500">{f.label}</span>
                  <CheckCircle2
                    size={13}
                    className={fontFamily === f.key ? 'text-primary' : 'text-transparent'}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* TTS */}
          <div>
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">
              Leitura em Voz Alta
            </p>
            <div className="bg-muted rounded-xl p-3">
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={() => setTtsPlaying(!ttsPlaying)}
                  className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity flex-shrink-0"
                >
                  {ttsPlaying ? <Pause size={15} /> : <Play size={15} />}
                </button>

                {ttsPlaying ? (
                  <div className="flex items-end gap-0.5 h-5">
                    {[1, 2, 3, 4, 5, 4, 3].map((h, i) => (
                      <div
                        key={`wave-${i}`}
                        className="w-1 bg-primary rounded-full tts-wave"
                        style={{ height: `${h * 4}px`, animationDelay: `${i * 0.1}s` }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <VolumeX size={14} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Pausado</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">Velocidade:</span>
                {speeds.map((s) => (
                  <button
                    key={`speed-${s}`}
                    onClick={() => setTtsSpeed(s)}
                    className={`text-xs px-1.5 py-0.5 rounded font-500 transition-all ${
                      ttsSpeed === s
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-border'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar TOC */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-72 bg-card border-r border-border flex flex-col transition-transform duration-300 ease-in-out pt-14 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:relative lg:translate-x-0 lg:pt-0 ${sidebarOpen ? 'lg:flex' : 'lg:hidden xl:flex'}`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <p className="text-xs text-muted-foreground">MININT — Função Pública</p>
              <p className="font-600 text-sm text-foreground">Índice de Capítulos</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <X size={15} className="text-muted-foreground" />
            </button>
          </div>

          {/* Stats */}
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Progresso Geral</span>
              <span className="text-xs font-700 tabular-nums text-foreground">
                {completedCount}/{totalCount}
              </span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock size={11} />
                <span>2h 18min estudadas</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Target size={11} />
                <span>🔥 5 dias seguidos</span>
              </div>
            </div>
          </div>

          {/* Chapter list */}
          <nav className="flex-1 overflow-y-auto py-2">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                disabled={ch.bloqueado}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                  ch.atual
                    ? 'bg-primary/10 border-r-2 border-primary'
                    : ch.bloqueado
                    ? 'opacity-40 cursor-not-allowed' :'hover:bg-muted'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    ch.concluido
                      ? 'bg-green-500 text-white'
                      : ch.atual
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted border border-border text-muted-foreground'
                  }`}
                >
                  {ch.concluido ? (
                    <CheckCircle2 size={12} />
                  ) : (
                    <span className="text-[10px] font-700">{ch.numero}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-xs leading-snug ${
                      ch.atual ? 'font-600 text-primary' : ch.concluido ? 'text-muted-foreground' : 'text-foreground'
                    }`}
                  >
                    {ch.titulo}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock size={9} className="text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">{ch.duracao}</span>
                    {ch.bloqueado && (
                      <span className="text-[10px] text-amber-500 font-500">🔒 Premium</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </nav>

          <div className="p-3 border-t border-border">
            <button
              onClick={() => router.push('/premium-access-payment-screen')}
              className="w-full bg-primary text-primary-foreground text-xs font-600 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              🔓 Desbloquear Capítulos Premium
            </button>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-foreground/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main reading area */}
        <main
          ref={contentRef}
          className="flex-1 overflow-y-auto"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-8 xl:px-12 py-8 sm:py-12">
            {/* Chapter header */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-600 text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  Capítulo 4
                </span>
                <span className="text-xs text-muted-foreground">22 min de leitura</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">MININT · Função Pública</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-800 text-foreground mb-4 leading-tight">
                Direitos e Deveres do Funcionário Público
              </h1>
              <p className="text-muted-foreground text-base leading-relaxed">
                Este capítulo aborda o regime jurídico dos direitos e obrigações dos funcionários ao serviço do Estado angolano, conforme estabelecido no Estatuto Geral dos Funcionários e Agentes do Estado.
              </p>
            </div>

            {/* Reading progress bar (mobile) */}
            <div className="sm:hidden mb-6">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span>Progresso de leitura</span>
                <span className="tabular-nums">{readingProgress}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${readingProgress}%` }}
                />
              </div>
            </div>

            {/* Content with watermark */}
            <div
              className={`watermark-overlay reader-content relative ${fontFamilyClass[fontFamily]}`}
              style={{ fontSize: `${fontSize}px` }}
            >
              {/* Watermark text layer */}
              <div
                className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none"
                aria-hidden="true"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={`wm-${i}`}
                    className="absolute text-primary/[0.04] text-xs font-500 whitespace-nowrap"
                    style={{
                      top: `${i * 14}%`,
                      left: '-10%',
                      transform: 'rotate(-35deg)',
                      fontSize: '11px',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Candidato: António Teca | BI: 000123456LA040 | 923 000 000 | PreparaçãoInteligente
                  </div>
                ))}
              </div>

              <div className="relative z-10">
                {paragraphs.map((p, i) => renderParagraph(p, i))}
              </div>
            </div>

            {/* Chapter navigation */}
            <div className="flex items-center justify-between mt-12 pt-8 border-t border-border">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group">
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <div className="text-left hidden sm:block">
                  <p className="text-xs text-muted-foreground">Capítulo anterior</p>
                  <p className="font-500 text-foreground text-sm">Cap. 3 — Princípios da Função Pública</p>
                </div>
                <span className="sm:hidden">Anterior</span>
              </button>

              <div className="text-center">
                <ProgressRing value={readingProgress} size={48} />
              </div>

              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group text-right">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">Próximo capítulo</p>
                  <p className="font-500 text-foreground text-sm">Cap. 5 — Regime Disciplinar</p>
                </div>
                <span className="sm:hidden">Próximo</span>
                <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Quiz section */}
            {showQuiz && (
              <div className="mt-12 animate-slide-up">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <BookOpen size={16} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="font-700 text-foreground">Mini-Quiz do Capítulo</h2>
                    <p className="text-xs text-muted-foreground">Teste o que aprendeu antes de avançar</p>
                  </div>
                </div>
                <ReaderQuiz />
              </div>
            )}

            {!showQuiz && (
              <div className="mt-12 p-5 bg-muted/50 border border-border rounded-2xl text-center">
                <AlertCircle size={20} className="mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Continue lendo para desbloquear o mini-quiz deste capítulo ({readingProgress}% lido)
                </p>
                <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden max-w-xs mx-auto">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${readingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="h-24" />
          </div>
        </main>
      </div>
    </div>
  );
}