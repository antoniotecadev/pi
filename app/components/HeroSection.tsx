'use client';

import Link from 'next/link';
import { PUBLISHED_CONTEST_IDS } from '@/data/contest-meta';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Target,
  BarChart3,
  Zap,
  ShieldCheck,
  GraduationCap,
  Brain,
  Check,
  Play,
  ShieldAlert,
  HeartPulse,
  Briefcase,
  Landmark
} from 'lucide-react';

interface SectorInfo {
  id: string;
  name: string;
  badge: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: React.ReactNode;
  description: string;
}

const sectors: SectorInfo[] = [
  {
    id: 'minint',
    name: 'MININT',
    badge: 'Ministério do Interior',
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: <ShieldAlert />,
    description: 'Polícia Nacional, Serviços de Migração e Bombeiros'
  },
  {
    id: 'minsa',
    name: 'MINSA',
    badge: 'Ministério da Saúde',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: <HeartPulse />,
    description: 'Médicos, Enfermeiros e Técnicos de Diagnóstico'
  },
  {
    id: 'med',
    name: 'MED',
    badge: 'Ministério da Educação',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: <BookOpen />,
    description: 'Professores do Ensino Primário e Secundário'
  },
  {
    id: 'agt',
    name: 'AGT',
    badge: 'Administração Geral Tributária',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    icon: <Briefcase />,
    description: 'Fiscais Tributários, Aduaneiros e Auditores'
  },
  {
    id: 'bna',
    name: 'BNA & INSS',
    badge: 'Banca e Segurança Social',
    color: 'text-cyan-700',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    icon: <Landmark />,
    description: 'Banco Central, INSS e Setor Financeiro'
  }
];

// Só os concursos publicados (conteúdo revisto) aparecem na página inicial.
const visibleSectors = sectors.filter((sector) => PUBLISHED_CONTEST_IDS.includes(sector.id));

const featureList = [
  {
    id: '1',
    category: 'leitura',
    icon: <Zap className="w-6 h-6" />,
    title: "Leitor de Matérias",
    description: "As 5 matérias do concurso do MININT organizadas por secções, com destaque automático de artigos e leis, modo nocturno e leitura em voz alta.",
    badge: "MININT",
    highlightColor: "from-amber-500/20 to-orange-500/20"
  },
  {
    id: '2',
    category: 'simulados',
    icon: <GraduationCap className="w-6 h-6" />,
    title: "Simulados com Tempo por Pergunta",
    description: "Cada pergunta tem o seu cronómetro e avança sozinha, sem voltar atrás. Treina o ritmo de prova com perguntas comentadas e fonte legal.",
    badge: "Cronometrado",
    highlightColor: "from-blue-500/20 to-indigo-500/20"
  },
  {
    id: '3',
    category: 'desempenho',
    icon: <BarChart3 className="w-6 h-6" />,
    title: "Relatório por Matéria",
    description: "No fim de cada simulado vês em que matérias estás a perder mais pontos e por onde começar a revisão.",
    badge: "Desempenho",
    highlightColor: "from-emerald-500/20 to-teal-500/20"
  },
  {
    id: '4',
    category: 'desempenho',
    icon: <Target className="w-6 h-6" />,
    title: "Roteiro e Metas",
    description: "Um roteiro guiado pelas matérias obrigatórias e metas diárias para manteres a rotina de estudo.",
    badge: "Plano de estudo",
    highlightColor: "from-purple-500/20 to-pink-500/20"
  },
  {
    id: '5',
    category: 'recursos',
    icon: <ShieldCheck className="w-6 h-6" />,
    title: "Estudo Offline (Premium)",
    description: "Descarrega as matérias e os simulados uma vez e estuda sem gastar dados móveis, em até 2 aparelhos.",
    badge: "Economiza Dados",
    highlightColor: "from-sky-500/20 to-cyan-500/20"
  },
  {
    id: '6',
    category: 'recursos',
    icon: <Brain className="w-6 h-6" />,
    title: "Diagnóstico Gratuito",
    description: "10 perguntas das 5 matérias, sem criar conta. Descobre o teu nível antes de começar a estudar.",
    badge: "Grátis",
    highlightColor: "from-rose-500/20 to-red-500/20"
  }
];

const HeroSection: React.FC = () => {
  const router = useRouter();
  const [selectedSector, setSelectedSector] = useState<SectorInfo>(visibleSectors[0]);
  const [activeTab, setActiveTab] = useState<string>('todos');


  const filteredFeatures = activeTab === 'todos'
    ? featureList
    : featureList.filter(f => f.category === activeTab);

  const goToStart = () => router.push('/onboarding-contest-selection-screen');

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      <section className="relative border-b border-border/80">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,var(--background)_0%,var(--background)_52%,var(--muted)_100%)]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-8 lg:px-10 lg:pb-24 lg:pt-8">
          <div className="mb-16 flex items-center justify-between border-b border-border/80 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"><BookOpen className="h-4 w-4" /></div>
              <div><p className="text-sm font-extrabold tracking-tight">Preparação Inteligente</p><p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Concursos públicos · Angola</p></div>
            </div>
            <span className="hidden text-xs font-semibold text-muted-foreground sm:block">A sua aprovação começa com método.</span>
          </div>

          <div className="grid items-center gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
            <div>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#b17620]"><span className="h-px w-8 bg-[#b17620]" /> Preparação para o concurso do MININT</motion.div>
              <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }} className="max-w-2xl text-[clamp(2.7rem,5.4vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.055em]">Estude com clareza.<br /><span className="text-primary">Conquiste o seu lugar.</span></motion.h1>
              <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .16 }} className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">As 5 matérias obrigatórias do concurso do MININT, perguntas comentadas com fonte legal e simulados com tempo por pergunta para preparar a sua prova com confiança.</motion.p>

              <div className="mt-9">
                {visibleSectors.length > 1 && <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Escolha o seu concurso alvo</p>}
                <div className="flex max-w-xl flex-wrap gap-2">
                  {visibleSectors.length > 1 && visibleSectors.map((sector) => <button key={sector.id} onClick={() => setSelectedSector(sector)} className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-bold transition-colors ${selectedSector.id === sector.id ? `${sector.bgColor} ${sector.borderColor} ${sector.color}` : 'border-border bg-card/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground'}`}><span className="[&>svg]:h-3.5 [&>svg]:w-3.5">{sector.icon}</span>{sector.name}</button>)}
                </div>
              </div>

              <p className="mt-6 text-sm text-muted-foreground">10 perguntas, tempo por pergunta, sem criar conta. No fim vês em que matérias estás mais fraco.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><button onClick={() => router.push('/simulado')} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_8px_20px_rgba(23,54,93,.18)] transition hover:bg-primary/90">Fazer diagnóstico grátis do MININT <ArrowRight className="h-4 w-4" /></button><button onClick={goToStart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-border bg-card/70 px-6 py-3.5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary"><Play className="h-4 w-4" /> Escolher o meu concurso</button></div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground"><span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-600" /> Sem cartão de crédito</span><span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-600" /> Acesso imediato</span></div>
            </div>

            <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .18, duration: .55 }} className="relative">
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#b17620]/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-[0_24px_60px_rgba(23,54,93,.14)]">
                <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Dossiê de preparação</p><p className="mt-1 text-sm font-bold">{selectedSector.badge}</p></div><span className="rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">EM ESTUDO</span></div>
                <div className="grid gap-0 sm:grid-cols-[.9fr_1.1fr]"><div className="relative min-h-60 overflow-hidden bg-slate-900"><Image src="/assets/images/herobanner.png" alt="Ambiente de estudo da plataforma" fill sizes="(max-width: 640px) 100vw, 40vw" priority className="object-cover opacity-60" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/25 to-transparent" /><div className="absolute bottom-5 left-5 right-5 text-white"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#e7bd72]">Concurso seleccionado</p><p className="mt-1 text-xl font-bold">{selectedSector.name}</p><p className="mt-1 text-xs leading-5 text-slate-300">{selectedSector.description}</p></div></div>
                  <div className="p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-bold text-primary"><Brain className="h-4 w-4" /> Leitor inteligente</span><span className="text-[10px] font-semibold text-muted-foreground">CRA · ART. 105.º</span></div><div className="space-y-3"><div className="h-2 w-4/5 rounded bg-border" /><div className="h-2 w-full rounded bg-border" /><div className="h-2 w-11/12 rounded bg-border" /><div className="mt-5 rounded border-l-2 border-[#b17620] bg-card p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#b17620]">Ponto importante</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Os artigos e as leis citadas ficam destacados automaticamente no texto.</p></div></div><div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4"><span className="text-[10px] font-semibold text-muted-foreground">Progresso do edital</span><span className="text-xs font-bold text-primary">68%</span></div><div className="mt-2 h-1.5 rounded-full bg-border"><div className="h-1.5 w-[68%] rounded-full bg-primary" /></div></div></div>
              </div>
              <div className="mt-4 flex items-center justify-between px-1 text-xs text-muted-foreground"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Conteúdo revisto com a legislação em vigor</span><span className="font-bold text-primary">Preparação ao seu ritmo</span></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Section */}
      <div className="py-20 bg-muted/40 border-y border-border/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              Recursos de Alta Performance
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Tudo o que Você Precisa para uma Preparação Eficaz
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Ferramentas construídas com base na estrutura real das provas de concursos públicos angolanos.
            </p>

            {/* Feature Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              {[
                { id: 'todos', label: 'Todas as Ferramentas' },
                { id: 'leitura', label: 'Leitura' },
                { id: 'simulados', label: 'Simulados & Provas' },
                { id: 'desempenho', label: 'Desempenho & Metas' },
                { id: 'recursos', label: 'Offline & Grátis' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-card border border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredFeatures.map((feature) => (
                <motion.div
                  layout
                  key={feature.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="bg-card border border-border/80 hover:border-primary/50 rounded-[8px] p-6  transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-linear-to-bl ${feature.highlightColor} rounded-bl-full pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity`} />
                  
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        {feature.icon}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-muted border border-border text-muted-foreground">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                </motion.div>
              ))}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* Testimonials / Social Proof Section */}
      <div className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            {['Matérias organizadas com base na Constituição e na legislação angolana em vigor.',
              'Simulados com tempo por pergunta para treinares o ritmo de prova.',
              'Perguntas comentadas com a explicação e a fonte legal de cada resposta.'].map((text, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="bg-card border border-border/80 rounded-[8px] p-6 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </div>
                  <p className="text-sm font-bold text-foreground">{idx + 1}. Compromisso com a verdade</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="py-16 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-linear-to-r from-primary via-blue-900 to-indigo-950 text-white p-8 sm:p-12 overflow-hidden shadow-2xl border border-primary/30 text-center">
            
            {/* Ambient Lighting */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-foreground/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-md">
                Início Imediato  Sem Custo
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Pronto para Começar a Sua Preparação?
              </h2>

              <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto">
                Cadastre-se gratuitamente agora e faça já o diagnóstico gratuito do MININT.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => router.push('/onboarding-contest-selection-screen')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-extrabold px-8 py-4 rounded-xl shadow-xl hover:bg-slate-100 transition-all duration-200 text-base"
                >
                  Começar Minha Preparação
                  <ArrowRight className="w-5 h-5 text-primary" />
                </button>
              </div>

              <p className="text-xs text-slate-400 pt-2">
                Sem custos escondidos. O seu progresso e os seus resultados dependem de si — nós fornecemos as ferramentas.
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Preparação Inteligente · Plataforma independente de estudo, sem ligação ao MININT ou ao Governo de Angola.
        </p>
        <p className="mt-2 space-x-3">
          <Link href="/termos" className="underline underline-offset-2 hover:text-foreground">Termos de Utilização</Link>
          <Link href="/privacidade" className="underline underline-offset-2 hover:text-foreground">Política de Privacidade</Link>
        </p>
      </footer>
    </div>
  );
};

export default HeroSection;
