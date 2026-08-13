'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Download,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Search,
  Sparkles,
  Clock,
  Radio,
  FileText,
  Flame,
  X,
  Crown
} from 'lucide-react';
import { toast } from 'sonner';
import { deleteOfflineValue, readOfflineValue, writeOfflineValue } from '@/lib/offline-store';

const AUDIO_LIBRARY_CACHE_KEY = 'preparacao_audio_library_v1';
const OFFLINE_AUDIO_IDS_KEY = 'preparacao_offline_audios';

const audioTrackCacheKey = (trackId: string) => `preparacao_audio_track_${trackId}`;

export interface AudioTrack {
  id: string;
  titulo: string;
  categoria: 'Legislação' | 'Dicas de Exame' | 'Constituição' | 'Português' | 'Ética';
  duracao: string; // e.g. "04:15"
  duracaoSegundos: number;
  concursoRelacionado: string;
  narrador: string;
  resumoCurto: string;
  transcricaoCompleta: string;
  destaques: string[];
  destaqueExame: boolean;
  tamanhoOfflineMB: string;
}

export const initialAudioLibrary: AudioTrack[] = [
  {
    id: 'audio-01',
    titulo: 'Estatuto Geral dos Funcionários Públicos (Lei 26/22) — Resumo Essencial',
    categoria: 'Legislação',
    duracao: '05:30',
    duracaoSegundos: 330,
    concursoRelacionado: 'Geral (MININT, AGT, MINSA, MED)',
    narrador: 'Dr. Manuel Agostinho (Especialista em Direito Administrativo)',
    resumoCurto: 'Análise sintética dos deveres de lealdade, pontualidade, sigilo e o regime de progressão na carreira do Estado.',
    transcricaoCompleta: `Bem-vindo ao resumo em áudio do Estatuto Geral dos Funcionários e Agentes do Estado (Lei nº 26/22).
Nesta síntese, abordaremos os 3 pilares fundamentais cobrados nos exames de admissão em Angola:

1. Dever de Lealdade e Constituição: O funcionário deve agir com inteira fidelidade aos princípios constitucionais e ao interesse público.
2. Direitos Remuneratórios: A retribuição mensal é garantida e impenhorável salvo exceções legais de prestação de alimentos.
3. Incompatibilidades e Regime Disciplinar: É proibido o exercício simultâneo de outros cargos públicos remunerados, salvo docência ou investigação científica.

Dica chave de exame: As sanções disciplinares graves prescrevem em 1 ano, enquanto as leves prescrevem em 60 dias.`,
    destaques: ['Dever de Lealdade', 'Prazos de Prescrição Disciplinar', 'Incompatibilidades da Função'],
    destaqueExame: true,
    tamanhoOfflineMB: '4.2 MB'
  },
  {
    id: 'audio-02',
    titulo: 'Princípios Fundamentais da Constituição de Angola (CPA)',
    categoria: 'Constituição',
    duracao: '04:45',
    duracaoSegundos: 285,
    concursoRelacionado: 'MININT, AGT, PNA, Poder Judicial',
    narrador: 'Prof.ª Isabel de Oliveira',
    resumoCurto: 'Revisão dos artigos 1º ao 15º da Constituição: Estado de Direito, Soberania Popular e Separação de Poderes.',
    transcricaoCompleta: `A Constituição da República de Angola estabelece a estrutura basilar do Estado soberano.
Pontos mais perguntados nas provas da Função Pública:

• Artigo 1º (República de Angola): Angola é uma República soberana, baseada na dignidade da pessoa humana e na vontade do povo.
• Artigo 2º (Estado Democrático de Direito): Princípio da legalidade, separação e interdependência dos órgãos de soberania (Presidente, Assembleia Nacional e Tribunais).
• Artigo 3º (Soberania): Reside no povo, que a exerce através do sufrágio universal, livre, igual, direto e periódico.`,
    destaques: ['Separação de Poderes', 'Soberania Popular', 'Direitos Fundamentais'],
    destaqueExame: true,
    tamanhoOfflineMB: '3.8 MB'
  },
  {
    id: 'audio-03',
    titulo: 'Técnicas Infalíveis de Gestão de Tempo no Dia da Prova',
    categoria: 'Dicas de Exame',
    duracao: '03:50',
    duracaoSegundos: 230,
    concursoRelacionado: 'Todos os Concursos Públicos',
    narrador: 'Coach de Exames António Teca',
    resumoCurto: 'Estratégias para gerir os 90 minutos de exame, eliminar alternativas e controlar o nervosismo inicial.',
    transcricaoCompleta: `Estratégia prática para garantir a sua vaga no concurso público:

1. Regra das 3 Passagens:
- Passagem 1: Responda imediatamente apenas às questões fáceis e diretas (30 segundos por questão).
- Passagem 2: Resolva as questões que exigem cálculo ou interpretação de texto moderada.
- Passagem 3: Dedique os últimos 15 minutos às questões mais difíceis ou de eliminação.

2. Cuidado com as palavras armadilha: Atente para termos como "NUNCA", "EXCLUSIVAMENTE", "EXCEPTO" e "SEMPRE" nas opções de escolha múltipla.`,
    destaques: ['Regra das 3 Passagens', 'Identificação de Pegadinhas', 'Gestão do Cartão de Respostas'],
    destaqueExame: false,
    tamanhoOfflineMB: '2.9 MB'
  },
  {
    id: 'audio-04',
    titulo: 'Língua Portuguesa: Concordância Verbal e Regência Frequente',
    categoria: 'Português',
    duracao: '06:10',
    duracaoSegundos: 370,
    concursoRelacionado: 'Geral (MININT, MED, MINSA, AGT)',
    narrador: 'Prof. Mateus Bernardo (Linguística)',
    resumoCurto: 'Erros clássicos de português em exames: uso do verbo haver, concordância gramatical e regência de verbos administrativos.',
    transcricaoCompleta: `Revisão relâmpago de Língua Portuguesa para os testes do Estado:

• Verbo 'Haver' no sentido de existir: É impessoal e fica SEMPRE no singular! Exemplo correto: "Havia muitos candidatos no centro de exame", e nunca "Haviam".
• Verbo 'Fazer' indicando tempo decorrido: Fica no singular! Exemplo correto: "Faz três meses que saiu o edital".
• Crase: Nunca use crase antes de verbos ou palavras masculinas. Exemplo: "A partir de" não tem crase!`,
    destaques: ['Verbo Haver no Singular', 'Regras de Crase', 'Concordância Nominal e Verbal'],
    destaqueExame: true,
    tamanhoOfflineMB: '5.1 MB'
  },
  {
    id: 'audio-05',
    titulo: 'Código de Conduta & Deontologia na Administração Pública',
    categoria: 'Ética',
    duracao: '04:20',
    duracaoSegundos: 260,
    concursoRelacionado: 'MININT, AGT, INSS, Poder Local',
    narrador: 'Dra. Filomena Camuenho',
    resumoCurto: 'Princípios da probidade pública, combate ao suborno, nepotismo e cortesia no atendimento ao cidadão.',
    transcricaoCompleta: `A ética do agente público angolano baseia-se na transparência e no respeito aos direitos dos utentes.

Princípios chave:
1. Probidade Administrativa: Zelo pelo património do Estado e recusa absoluta de qualquer compensação indevida ou suborno.
2. Imparcialidade: Atendimento equitativo a todos os cidadãos sem privilégios por parentesco ou amizade.
3. Urbanidade e Cortesia: Tratamento digno e lesto aos utentes dos serviços públicos.`,
    destaques: ['Probidade Pública', 'Combate ao Nepotismo', 'Atendimento ao Cidadão'],
    destaqueExame: false,
    tamanhoOfflineMB: '3.4 MB'
  }
];

interface AudioLibraryProps {
  isPremium?: boolean;
}

export default function AudioLibrary({ isPremium = false }: AudioLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [audioLibrary, setAudioLibrary] = useState<AudioTrack[]>(initialAudioLibrary);
  const [audioLibraryHydrated, setAudioLibraryHydrated] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(initialAudioLibrary[0] ?? null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [offlineTrackIds, setOfflineTrackIds] = useState<string[]>([]);

  const [bookmarkedTrackIds, setBookmarkedTrackIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['audio-01'];
    try {
      const savedBookmarks = localStorage.getItem('preparacao_bookmarked_audios');
      return savedBookmarks ? JSON.parse(savedBookmarks) : ['audio-01'];
    } catch {
      return ['audio-01'];
    }
  });

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const speechIndexRef = useRef<number>(0);
  const speechChunksRef = useRef<string[]>([]);
  const isSpeakingRef = useRef<boolean>(false);

  // O catálogo atual é sempre sincronizado com o IndexedDB. Assim, uma
  // atualização dinâmica continua disponível quando o estudante fica offline.
  useEffect(() => {
    let cancelled = false;

    const hydrateAudioLibrary = async () => {
      const cachedLibrary = await readOfflineValue<AudioTrack[]>(AUDIO_LIBRARY_CACHE_KEY);

      if (!cancelled && Array.isArray(cachedLibrary) && cachedLibrary.length > 0) {
        setAudioLibrary(cachedLibrary);
        setCurrentTrack(cachedLibrary[0] ?? null);
      } else {
        await writeOfflineValue(AUDIO_LIBRARY_CACHE_KEY, initialAudioLibrary);
      }

      if (!cancelled) setAudioLibraryHydrated(true);

      const cachedOfflineIds = await readOfflineValue<string[]>(OFFLINE_AUDIO_IDS_KEY);
      if (!cancelled && Array.isArray(cachedOfflineIds)) {
        setOfflineTrackIds(cachedOfflineIds);
      } else if (typeof window !== 'undefined') {
        try {
          const legacyOfflineIds = JSON.parse(localStorage.getItem(OFFLINE_AUDIO_IDS_KEY) ?? 'null');
          if (Array.isArray(legacyOfflineIds)) {
            setOfflineTrackIds(legacyOfflineIds);
            await writeOfflineValue(OFFLINE_AUDIO_IDS_KEY, legacyOfflineIds);
          }
        } catch {
          // O cache antigo pode estar inválido; começamos com uma lista vazia.
        }
      }
    };

    void hydrateAudioLibrary();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!audioLibraryHydrated || audioLibrary.length === 0) return;

    void writeOfflineValue(AUDIO_LIBRARY_CACHE_KEY, audioLibrary);
  }, [audioLibrary, audioLibraryHydrated]);

  // Initialize SpeechSynthesis on mount & warm voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      const loadVoices = () => {
        if (synthRef.current) {
          synthRef.current.getVoices();
        }
      };
      loadVoices();
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      isSpeakingRef.current = false;
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Escolhe a MELHOR voz portuguesa disponível, não apenas a primeira.
  // Vozes "Online"/"Natural"/"Neural" (Google, Microsoft) soam muito melhor
  // do que as vozes "locais"/legacy do sistema operativo, que são as mais robóticas.
  const getPortugueseVoice = (synth: SpeechSynthesis): SpeechSynthesisVoice | null => {
    if (!synth) return null;
    const voices = synth.getVoices();
    if (!voices || voices.length === 0) return null;

    const ptVoices = voices.filter(
      v =>
        v.lang === 'pt-PT' ||
        v.lang === 'pt-AO' ||
        v.lang === 'pt-BR' ||
        v.lang.toLowerCase().startsWith('pt') ||
        v.name.toLowerCase().includes('portug')
    );

    if (ptVoices.length === 0) return null;

    // Sinais de qualidade no nome da voz (Chrome/Edge expõem isto no nome)
    const QUALITY_HINTS = ['online', 'natural', 'neural', 'google', 'premium', 'enhanced', 'wavenet'];
    // Vozes conhecidas por soarem muito sintéticas/robóticas — penalizar
    const ROBOTIC_HINTS = ['espeak', 'compact', 'zira', 'pico', 'novelty'];

    const score = (v: SpeechSynthesisVoice): number => {
      let s = 0;
      const name = v.name.toLowerCase();

      // Preferir pt-PT (ou pt-AO) sobre pt-BR, já que o texto é PT-PT/Angola
      if (v.lang === 'pt-PT' || v.lang === 'pt-AO') s += 5;
      else if (v.lang === 'pt-BR') s += 2;

      // Vozes "não locais" (localService === false) costumam ser vozes de
      // nuvem de alta qualidade (Google/Microsoft), em vez das vozes TTS
      // instaladas localmente no SO, que soam mais robóticas.
      if (v.localService === false) s += 4;

      if (QUALITY_HINTS.some(h => name.includes(h))) s += 6;
      if (ROBOTIC_HINTS.some(h => name.includes(h))) s -= 6;

      return s;
    };

    return [...ptVoices].sort((a, b) => score(b) - score(a))[0];
  };

  const splitTextIntoSentenceChunks = (text: string): string[] => {
    const clean = text.replace(/[*#_~`]/g, '').trim();
    const parts = clean.split(/(?<=[.!?\n])\s+/);
    const chunks: string[] = [];
    let current = '';

    for (const p of parts) {
      if (!p.trim()) continue;
      if ((current + ' ' + p).length > 180) {
        if (current.trim()) chunks.push(current.trim());
        current = p;
      } else {
        current += (current ? ' ' : '') + p;
      }
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks.length > 0 ? chunks : [clean];
  };

  const playSpeechChunkSequence = (speed: number) => {
    if (!isSpeakingRef.current || !synthRef.current || 'SpeechSynthesisUtterance' in window === false) return;
    const chunks = speechChunksRef.current;
    const idx = speechIndexRef.current;

    if (idx >= chunks.length) {
      isSpeakingRef.current = false;
      setIsPlaying(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      setCurrentTime(0);
      return;
    }

    const chunkText = chunks[idx];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    const ptVoice = getPortugueseVoice(synthRef.current);

    if (ptVoice) {
      utterance.voice = ptVoice;
      utterance.lang = ptVoice.lang;
    } else {
      utterance.lang = 'pt-PT';
    }

    // Um rate ligeiramente abaixo de 1 e um pitch muito ligeiramente mais
    // baixo tende a soar menos "robótico" na maioria das vozes TTS,
    // porque as vozes sintéticas costumam soar apressadas/agudas por defeito.
    utterance.rate = speed * 0.95;
    utterance.pitch = 0.95;
    utterance.volume = 1.0;

    utterance.onend = () => {
      if (!isSpeakingRef.current) return;
      speechIndexRef.current += 1;
      if (speechIndexRef.current < chunks.length) {
        // Pequena pausa entre frases — o encadeamento imediato de utterances
        // é uma das razões pelas quais o Web Speech soa "robótico" e sem
        // respiração natural entre frases.
        setTimeout(() => playSpeechChunkSequence(speed), 120);
      } else {
        isSpeakingRef.current = false;
        setIsPlaying(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        setCurrentTime(0);
      }
    };

    utterance.onerror = (e) => {
      if (!isSpeakingRef.current) return;

      // Chrome/Safari emit these events when speech is deliberately stopped
      // or replaced by another chunk. They are not playback failures.
      if (e.error === 'canceled' || e.error === 'interrupted') {
        return;
      }

      // Do not break the whole audio library because one browser voice failed
      // on a single chunk. Skip it and continue with the next one.
      console.warn('Speech synthesis chunk skipped:', e.error || 'unknown error');
      speechIndexRef.current += 1;
      if (speechIndexRef.current < chunks.length) {
        setTimeout(() => playSpeechChunkSequence(speed), 120);
      } else {
        isSpeakingRef.current = false;
        setIsPlaying(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    synthRef.current.speak(utterance);
  };

  const startSpeechSynthesis = (track: AudioTrack, startFromSec: number, speed: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= track.duracaoSegundos) {
          isSpeakingRef.current = false;
          setIsPlaying(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev + 1;
      });
    }, 1000 / speed);

    if (synthRef.current) {
      synthRef.current.cancel();
      speechChunksRef.current = splitTextIntoSentenceChunks(track.transcricaoCompleta);
      speechIndexRef.current = 0;
      isSpeakingRef.current = true;
      playSpeechChunkSequence(speed);
    }
  };

  // Simulate audio playback or use Web Speech Synthesis
  const togglePlayTrack = (track: AudioTrack) => {
    if (!isPremium) {
      setShowPremiumModal(true);
      return;
    }

    if (currentTrack?.id !== track.id) {
      isSpeakingRef.current = false;
      if (synthRef.current) synthRef.current.cancel();
      setCurrentTrack(track);
      setCurrentTime(0);
      setIsPlaying(true);
      startSpeechSynthesis(track, 0, playbackSpeed);
      return;
    }

    if (isPlaying) {
      isSpeakingRef.current = false;
      setIsPlaying(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (synthRef.current) synthRef.current.cancel();
    } else {
      setIsPlaying(true);
      startSpeechSynthesis(track, currentTime, playbackSpeed);
    }
  };

  const handleChangeSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);

    if (isPlaying && currentTrack) {
      startSpeechSynthesis(currentTrack, currentTime, nextSpeed);
    }

    toast.info(`Velocidade de Áudio: ${nextSpeed}x`);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSec = Number(e.target.value);
    setCurrentTime(newSec);
    if (isPlaying && currentTrack) {
      startSpeechSynthesis(currentTrack, newSec, playbackSpeed);
    }
  };

  const toggleOfflineSave = (trackId: string, trackTitle: string) => {
    let updated: string[];
    if (offlineTrackIds.includes(trackId)) {
      updated = offlineTrackIds.filter((id) => id !== trackId);
      toast.info('Removido do Modo Offline', { description: trackTitle });
    } else {
      updated = [...offlineTrackIds, trackId];
      toast.success('Guardado para Ouvir Offline!', {
        description: `${trackTitle} está disponível sem ligação à internet.`
      });
    }
    setOfflineTrackIds(updated);
    const track = audioLibrary.find((item) => item.id === trackId);
    void writeOfflineValue(OFFLINE_AUDIO_IDS_KEY, updated);
    if (track) {
      if (updated.includes(trackId)) {
        void writeOfflineValue(audioTrackCacheKey(trackId), track);
      } else {
        void deleteOfflineValue(audioTrackCacheKey(trackId));
      }
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(OFFLINE_AUDIO_IDS_KEY, JSON.stringify(updated));
    }
  };

  const toggleBookmark = (trackId: string) => {
    let updated: string[];
    if (bookmarkedTrackIds.includes(trackId)) {
      updated = bookmarkedTrackIds.filter((id) => id !== trackId);
      toast.info('Marcador Removido');
    } else {
      updated = [...bookmarkedTrackIds, trackId];
      toast.success('Adicionado aos Favoritos de Áudio!');
    }
    setBookmarkedTrackIds(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_bookmarked_audios', JSON.stringify(updated));
    }
  };

  const handleDownloadScript = (track: AudioTrack) => {
    const content = `======================================================\n` +
      `PREPARAÇÃO INTELIGENTE ANGOLA — ÁUDIO RESUMO\n` +
      `======================================================\n` +
      `TÍTULO: ${track.titulo}\n` +
      `CATEGORIA: ${track.categoria} | CONCURSO: ${track.concursoRelacionado}\n` +
      `NARRADOR: ${track.narrador}\n` +
      `======================================================\n\n` +
      `RESUMO EXECUTIVO:\n${track.resumoCurto}\n\n` +
      `PONTOS CHAVE DE EXAME:\n` +
      track.destaques.map((d, i) => ` ${i + 1}. ${d}`).join('\n') + `\n\n` +
      `TRANSCRICAO INTEGRAL DO AUDIO:\n` +
      `${track.transcricaoCompleta}\n\n` +
      `======================================================\n` +
      `Estude onde e quando quiser — Preparação Inteligente Angola\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Audio_Resumo_${track.titulo.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('Transcrição Descarregada!', {
      description: 'Podes ler ou imprimir o roteiro do áudio.'
    });
  };

  // Filtered tracks
  const categories = ['Todos', 'Legislação', 'Constituição', 'Dicas de Exame', 'Português', 'Ética'];

  const filteredTracks = audioLibrary.filter((t) => {
    const matchesCat = selectedCategory === 'Todos' || t.categoria === selectedCategory;
    const matchesSearch =
      t.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.resumoCurto.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.concursoRelacionado.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Audio Player Card (Sticky or Top Featured) */}
      {currentTrack && (
        <div className="bg-linear-to-r from-primary/10 via-card to-card border border-primary/25 rounded-3xl p-6 relative overflow-hidden space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-[8px] bg-primary text-primary-foreground flex items-center justify-center text-2xl font-800 shadow-lg relative shrink-0">
                <Headphones size={28} className={isPlaying ? 'animate-bounce' : ''} />
                {isPlaying && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-card animate-ping" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-primary/15 text-primary text-[10px] font-800 px-2.5 py-0.5 rounded-full border border-primary/20 uppercase tracking-wider">
                    {currentTrack.categoria}
                  </span>
                  <span className="text-xs text-muted-foreground font-600">
                    {currentTrack.concursoRelacionado}
                  </span>
                  {offlineTrackIds.includes(currentTrack.id) && (
                    <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={10} />
                      Disponível Offline
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-800 text-foreground mt-1 leading-snug">
                  {currentTrack.titulo}
                </h3>
                <p className="text-xs text-muted-foreground font-500 mt-0.5">
                  Narrado por: {currentTrack.narrador}
                </p>
              </div>
            </div>

            {/* Quick Track Actions */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                onClick={() => toggleOfflineSave(currentTrack.id, currentTrack.titulo)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer ${offlineTrackIds.includes(currentTrack.id)
                    ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                    : 'bg-muted text-muted-foreground hover:text-foreground border border-border'
                  }`}
                title="Guardar para ouvir sem internet"
              >
                <Download size={14} />
                <span className="hidden sm:inline">
                  {offlineTrackIds.includes(currentTrack.id) ? 'Guardado Offline' : 'Baixar Offline'}
                </span>
              </button>

              <button
                onClick={() => setShowTranscript((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-700 border transition-all cursor-pointer ${showTranscript
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground hover:text-foreground border-border'
                  }`}
              >
                <FileText size={14} />
                <span className="hidden sm:inline">Transcrição</span>
              </button>
            </div>
          </div>

          {/* Progress Bar & Time Labels */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-muted-foreground font-600">
              <span>{formatTime(currentTime)}</span>
              <span>{currentTrack.duracao}</span>
            </div>

            <input
              type="range"
              min="0"
              max={currentTrack.duracaoSegundos}
              value={currentTime}
              onChange={handleSeek}
              className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
            />
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentTime(Math.max(0, currentTime - 10))}
                className="p-2.5 rounded-xl bg-muted hover:bg-card border border-border text-foreground transition-all cursor-pointer active:scale-95 text-xs font-700 flex items-center gap-1"
                title="Voltar 10 segundos"
              >
                <RotateCcw size={14} />
                <span>-10s</span>
              </button>

              <button
                onClick={() => togglePlayTrack(currentTrack)}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-[8px] text-xs font-800 transition-all cursor-pointer shadow-md active:scale-95"
              >
                {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                <span>{isPlaying ? 'Pausar' : 'Ouvir Agora'}</span>
              </button>

              <button
                onClick={() => setCurrentTime(Math.min(currentTrack.duracaoSegundos, currentTime + 10))}
                className="p-2.5 rounded-xl bg-muted hover:bg-card border border-border text-foreground transition-all cursor-pointer active:scale-95 text-xs font-700 flex items-center gap-1"
                title="Avançar 10 segundos"
              >
                <RotateCcw size={14} className="rotate-180" />
                <span>+10s</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleChangeSpeed}
                className="px-3 py-2 rounded-xl bg-muted border border-border text-xs font-800 text-foreground hover:bg-card transition-all cursor-pointer"
                title="Ajustar velocidade de reprodução"
              >
                {playbackSpeed}x Velocidade
              </button>

              <button
                onClick={() => toggleBookmark(currentTrack.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${bookmarkedTrackIds.includes(currentTrack.id)
                    ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                    : 'bg-muted border-border text-muted-foreground'
                  }`}
                title="Marcar como favorito"
              >
                {bookmarkedTrackIds.includes(currentTrack.id) ? (
                  <BookmarkCheck size={16} />
                ) : (
                  <Bookmark size={16} />
                )}
              </button>

              <button
                onClick={() => handleDownloadScript(currentTrack)}
                className="p-2.5 rounded-xl bg-muted hover:bg-card border border-border text-foreground transition-all cursor-pointer"
                title="Descarregar Texto Formatado em Ficheiro .txt"
              >
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* Transcript Panel Overlay/Expand */}
          {showTranscript && (
            <div className="bg-card border border-border rounded-[8px] p-4 space-y-3 mt-2 animate-fade-in text-xs">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-800 text-foreground flex items-center gap-1.5">
                  <FileText size={14} className="text-primary" /> Transcrição do Áudio & Notas
                </span>
                <button
                  onClick={() => setShowTranscript(false)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="bg-muted/40 p-3 rounded-xl leading-relaxed text-foreground/90 space-y-2 max-h-48 overflow-y-auto">
                <p className="whitespace-pre-line font-500">{currentTrack.transcricaoCompleta}</p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-muted-foreground font-600">
                  <Sparkles size={12} className="text-primary" />
                  <span>Pontos Chave: {currentTrack.destaques.join(' · ')}</span>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(currentTrack.transcricaoCompleta);
                    toast.success('Transcrição Copiada!');
                  }}
                  className="text-primary font-700 hover:underline cursor-pointer"
                >
                  Copiar Transcrição
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Section Header */}
      <div className="bg-card border border-border rounded-3xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="text-primary w-5 h-5 animate-pulse" />
              <h3 className="font-800 text-foreground text-lg sm:text-xl">
                Biblioteca de Áudio & Resumos Offline
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Ouça aulas curtas e leis explicadas enquanto viaja no candongueiro ou estuda sem internet.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-3.5 py-2 rounded-[8px] text-xs font-700">
            <CheckCircle2 size={15} />
            <span>{offlineTrackIds.length} Áudios Guardados Offline</span>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Categories pill list */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-700 transition-all cursor-pointer whitespace-nowrap ${selectedCategory === cat
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Pesquisar áudio ou lei..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-xl pl-9 pr-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Audio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isPlayingThis = isCurrent && isPlaying;
            const isOffline = offlineTrackIds.includes(track.id);

            return (
              <div
                key={track.id}
                className={`border rounded-[8px] p-4.5 bg-card transition-all duration-200 relative flex flex-col justify-between space-y-3 ${isCurrent
                    ? 'border-primary ring-2 ring-primary/10 shadow-md'
                    : 'border-border hover:border-primary/40 hover:shadow-sm'
                  }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="bg-primary/10 text-primary text-[10px] font-800 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      {track.categoria}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {track.destaqueExame && (
                        <span className="bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-800 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Flame size={10} /> Recorrente em Provas
                        </span>
                      )}

                      {isOffline && (
                        <span
                          className="text-emerald-500 p-1"
                          title="Ficheiro guardado localmente para escuta sem internet"
                        >
                          <CheckCircle2 size={15} />
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="font-800 text-foreground text-sm leading-snug line-clamp-2">
                    {track.titulo}
                  </h4>

                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 font-500 leading-relaxed">
                    {track.resumoCurto}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {track.destaques.map((d, i) => (
                      <span
                        key={i}
                        className="bg-muted/70 text-muted-foreground text-[10px] font-600 px-2 py-0.5 rounded-md"
                      >
                        • {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Controls for Track Card */}
                <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground font-mono text-[11px]">
                    <Clock size={12} />
                    <span>{track.duracao}</span>
                    <span>• {track.tamanhoOfflineMB}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleOfflineSave(track.id, track.titulo)}
                      className={`p-2 rounded-lg border transition-all cursor-pointer ${isOffline
                          ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                          : 'bg-muted text-muted-foreground hover:text-foreground border-border'
                        }`}
                      title={isOffline ? 'Disponível offline' : 'Guardar offline'}
                    >
                      <Download size={13} />
                    </button>

                    <button
                      onClick={() => togglePlayTrack(track)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-800 text-xs transition-all cursor-pointer ${isPlayingThis
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-primary text-primary-foreground hover:opacity-90 shadow-sm'
                        }`}
                    >
                      {isPlayingThis ? (
                        <>
                          <Pause size={13} fill="currentColor" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play size={13} fill="currentColor" />
                          <span>Ouvir</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showPremiumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                  <Crown size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-600">Recurso Premium</p>
                  <h3 className="mt-1 text-xl font-extrabold text-foreground">Áudio exclusivo Premium</h3>
                </div>
              </div>
              <button
                onClick={() => setShowPremiumModal(false)}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              A reprodução dos áudios está disponível apenas para assinantes Premium.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
              <button
                onClick={() => { window.location.href = '/premium-access-payment-screen'; }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground hover:opacity-90"
              >
                <Crown size={16} />
                Obter Premium
              </button>
              <button
                onClick={() => setShowPremiumModal(false)}
                className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-bold text-muted-foreground hover:bg-muted"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
