'use client';

import { readActiveContest } from '@/lib/active-contest';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Menu, X, Sun, Moon, Coffee, VolumeX, Play, Pause, Bookmark, BookmarkCheck, BookMarked, CheckCircle2, AlertCircle, ZoomIn, ZoomOut, Settings2, Home, CreditCard, BookOpen, Clock, Target, Eye, EyeOff, Sparkles, Mic, MicOff, FileText, Trash2, Copy, Check, Save, Edit, RefreshCw, Printer, Lock, Crown, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { PREMIUM_PRICE } from '@/lib/premium';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import ReaderQuiz from './ReaderQuiz';
import ProgressRing from './ProgressRing';
import ExportPdfModal from './ExportPdfModal';

import { getSubCareerKeyForArea } from '@/data/contest-meta';
import { concursos } from '@/data/concurso-data';
import { readStudyTrack, writeStudyTrack, type StudyTrack } from '@/lib/study-track';
import type { ChapterProgress, ActiveContestInfo } from '@/lib/content-types';
import { fetchChapterContent, fetchContestMeta } from '@/lib/content-client';
import type { ContestMeta } from '@/lib/content-client';

interface Chapter {
  id: string;
  numero: number;
  titulo: string;
  duracao: string;
  concluido: boolean;
  atual?: boolean;
  bloqueado?: boolean;
}

interface StudyNote {
  id: string;
  capituloId: string;
  capituloTitulo: string;
  texto: string;
  data: string;
}

type ThemeMode = 'day' | 'night' | 'sepia';
type FontFamily = 'sans' | 'serif' | 'dyslexic';

interface ISpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: { length: number;[index: number]: { isFinal: boolean;[index: number]: { transcript: string } } } }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SmartReaderClientProps {
  initialIsPremium?: boolean;
}

export default function SmartReaderClient({ initialIsPremium = false }: SmartReaderClientProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('day');
  const [contestId, setContestId] = useState<string>('minint');
  // Chave da área escolhida (ex: minint-sic) e percurso activo: matérias do
  // concurso ('core') ou capítulos da área ('area').
  const [areaSubCareerKey, setAreaSubCareerKey] = useState<string | undefined>(undefined);
  const [studyTrack, setStudyTrack] = useState<StudyTrack>('core');
  const subCareerKey = studyTrack === 'area' ? areaSubCareerKey : undefined;
  const [contestInfo, setContestInfo] = useState<ActiveContestInfo | null>(null);
  const [contestMeta, setContestMeta] = useState<ContestMeta | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterContent, setChapterContent] = useState<string>('');
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [currentChapterNumero, setCurrentChapterNumero] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(initialIsPremium);
  // Pré-visualização gratuita: capítulos abertos e secções bloqueadas.
  const [freeChapterNumbers, setFreeChapterNumbers] = useState<number[]>([1]);
  const [chapterPreview, setChapterPreview] = useState<{ lockedSections: string[]; totalSections: number } | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    setIsPremium(initialIsPremium);
    const savedContestId = readActiveContest();
    const savedArea = localStorage.getItem('preparacao_active_area') || undefined;
    let savedSubCareerKey = localStorage.getItem('preparacao_active_sub_career') || undefined;
    if (!savedSubCareerKey) {
      savedSubCareerKey = getSubCareerKeyForArea(savedContestId, savedArea);
    }
    // Nome da área escolhida pelo candidato (ex: "Serviço de Investigação
    // Criminal (SIC)"), em vez do valor genérico do concurso.
    const contestAreas = concursos.find((c) => c.id === savedContestId)?.areas ?? [];
    const chosenArea =
      contestAreas.find((a) => a.id === savedArea) ??
      (savedSubCareerKey ? contestAreas.find((a) => getSubCareerKeyForArea(savedContestId, a.id) === savedSubCareerKey) : undefined);
    const track = readStudyTrack(savedContestId);
    setContestId(savedContestId);
    setAreaSubCareerKey(savedSubCareerKey);
    setStudyTrack(track);
    const activeSubCareerKey = track === 'area' ? savedSubCareerKey : undefined;
    // Capítulo pedido no endereço (?capitulo=N), vindo do painel, roteiro ou favoritos.
    const requestedChapter = Number(new URLSearchParams(window.location.search).get('capitulo')) || null;

    void (async () => {
      const meta = await fetchContestMeta(savedContestId);
      if (cancelled) return;
      setContestMeta(meta);
      if (!meta) { setLoading(false); return; }
      setContestInfo(chosenArea ? { ...meta.activeContest, area: chosenArea.nome } : meta.activeContest);
      const activeChapter = meta.chapters.find(c => c.atual) || meta.chapters[0];
      if (!activeChapter) { setLoading(false); return; }
      // Free users: force to chapter 1 only
      const premium = initialIsPremium;
      const allowedFree = activeSubCareerKey ? [1] : meta.freePreview ?? [1];
      const requestedOk =
        requestedChapter !== null &&
        (premium || allowedFree.includes(requestedChapter)) &&
        (activeSubCareerKey
          ? (meta.subCareers.find((sc) => sc.key === activeSubCareerKey)?.chapters ?? []).some((c) => c.numero === requestedChapter)
          : meta.chapters.some((c) => c.numero === requestedChapter));
      const chapterNum = requestedOk ? requestedChapter! : premium ? activeChapter.numero : 1;
      setCurrentChapterNumero(chapterNum);

      // Prefer sub-career content if available
      const subCareerList = activeSubCareerKey
        ? meta.subCareers.find(s => s.key === activeSubCareerKey)?.chapters
        : undefined;
      if (subCareerList && subCareerList.length > 0) {
        const uiChapters: Chapter[] = subCareerList.map(cp => ({
          id: cp.id,
          numero: cp.numero,
          titulo: cp.titulo,
          duracao: cp.duracao,
          concluido: false,
          atual: cp.numero === chapterNum,
          bloqueado: !premium && cp.numero > 1,
        }));
        setChapters(uiChapters);
        const subChapter = subCareerList.find(c => c.numero === chapterNum) || subCareerList[0];
        const content = await fetchChapterContent(savedContestId, subChapter.numero, activeSubCareerKey);
        if (cancelled) return;
        if (content) {
          setChapterContent(content.conteudo);
          setChapterPreview(content.preview ?? null);
          setCurrentChapter({ id: content.id, numero: content.numero, titulo: content.titulo, duracao: content.duracao, concluido: false, atual: true });
        }
        setLoading(false);
        return;
      }

      // Fallback: generic contest content
      const chapterData = await fetchChapterContent(savedContestId, chapterNum);
      if (cancelled) return;
      const freePreview = meta.freePreview ?? [1];
      setFreeChapterNumbers(freePreview);
      if (chapterData) {
        setChapterContent(chapterData.conteudo);
        setChapterPreview(chapterData.preview ?? null);
        setCurrentChapter({ id: chapterData.id, numero: chapterData.numero, titulo: chapterData.titulo, duracao: chapterData.duracao, concluido: false, atual: true });
      }
      const uiChapters: Chapter[] = meta.chapters.map(cp => ({
        id: cp.id,
        numero: cp.numero,
        titulo: cp.titulo,
        duracao: '15 min',
        concluido: cp.concluido && premium,
        atual: premium ? (cp.atual ?? false) : cp.numero === 1,
        bloqueado: !premium && !freePreview.includes(cp.numero),
      }));
      setChapters(uiChapters);
      setLoading(false);
    })();

    return () => { cancelled = true; };
  }, []);
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState<FontFamily>('sans');
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState(1);
  const [showAccessibility, setShowAccessibility] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [dimLevel, setDimLevel] = useState<'none' | 'soft' | 'deep'>('soft');
  const [exportPdfOpen, setExportPdfOpen] = useState(false);
  const [showPremiumUpgradeModal, setShowPremiumUpgradeModal] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Web Speech Synthesis Refs
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Bookmarks per contest state
  const [bookmarkedChapters, setBookmarkedChapters] = useState<number[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = () => {
          synthRef.current?.getVoices();
        };
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      isTtsSpeakingRef.current = false;
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`preparacao_bookmarks_${contestId}`);
      if (saved) {
        try {
          setBookmarkedChapters(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [contestId]);

  const isCurrentBookmarked = bookmarkedChapters.includes(currentChapterNumero);

  const toggleBookmarkChapter = () => {
    let nextBookmarks: number[];
    if (isCurrentBookmarked) {
      nextBookmarks = bookmarkedChapters.filter(c => c !== currentChapterNumero);
      toast.info('Marcador Removido', { description: `Capítulo ${currentChapterNumero} removido dos favoritos.` });
    } else {
      nextBookmarks = [...bookmarkedChapters, currentChapterNumero];
      toast.success('Capítulo Marcado!', { description: `Capítulo ${currentChapterNumero} guardado nos favoritos.` });
    }
    setBookmarkedChapters(nextBookmarks);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`preparacao_bookmarks_${contestId}`, JSON.stringify(nextBookmarks));
    }
  };

  const ttsChunksRef = useRef<string[]>([]);
  const ttsIndexRef = useRef<number>(0);
  const isTtsSpeakingRef = useRef<boolean>(false);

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
        v.name.toLowerCase().includes('portuguese') ||
        v.name.toLowerCase().includes('português')
    );

    if (ptVoices.length === 0) return null;

    const qualityHints = ['online', 'natural', 'neural', 'google', 'premium', 'enhanced', 'wavenet'];
    const roboticHints = ['espeak', 'compact', 'zira', 'pico', 'novelty'];

    const score = (voice: SpeechSynthesisVoice): number => {
      let total = 0;
      const name = voice.name.toLowerCase();

      if (voice.lang === 'pt-PT' || voice.lang === 'pt-AO') total += 5;
      else if (voice.lang === 'pt-BR') total += 2;

      if (voice.localService === false) total += 4;
      if (qualityHints.some(hint => name.includes(hint))) total += 6;
      if (roboticHints.some(hint => name.includes(hint))) total -= 6;

      return total;
    };

    return [...ptVoices].sort((a, b) => score(b) - score(a))[0] ?? null;
  };

  const waitForSpeechVoices = async (synth: SpeechSynthesis, timeoutMs = 1200): Promise<void> => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (synth.getVoices().length > 0) return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };

  const splitTextIntoSentenceChunks = (text: string): string[] => {
    // Normaliza abreviaturas jurídicas para a síntese de voz (evita que o
    // ponto de "art." corte a frase e que "n.º" seja soletrado).
    const clean = text
      .replace(/[*#_~`]/g, '')
      .replace(/^\s*-\s+/gm, '')
      .replace(/\bn\.º/g, 'número')
      .replace(/\barts\./gi, 'artigos')
      .replace(/\bart\./gi, 'artigo')
      .replace(/\bc\.\s(?=\d)/g, 'cerca de ')
      .replace(/(\d+)\/(\d{2,4})\b/g, '$1 barra $2')
      .trim();
    const parts = clean.replace(/([.!?\n])\s+/g, '$1\u0000').split('\u0000');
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

  const playTtsChunkSequence = async (speed: number) => {
    if (!isTtsSpeakingRef.current || !synthRef.current || 'SpeechSynthesisUtterance' in window === false) return;
    const chunks = ttsChunksRef.current;
    const idx = ttsIndexRef.current;

    if (idx >= chunks.length) {
      isTtsSpeakingRef.current = false;
      setTtsPlaying(false);
      return;
    }

    const chunkText = chunks[idx];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    const synth = synthRef.current;

    await waitForSpeechVoices(synth);
    if (!isTtsSpeakingRef.current) return;

    const ptVoice = getPortugueseVoice(synthRef.current);

    if (ptVoice) {
      utterance.voice = ptVoice;
      utterance.lang = ptVoice.lang;
    } else {
      utterance.lang = 'pt-PT';
    }

    utterance.rate = speed;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onend = () => {
      if (!isTtsSpeakingRef.current) return;
      ttsIndexRef.current += 1;
      if (ttsIndexRef.current < chunks.length) {
        playTtsChunkSequence(speed);
      } else {
        isTtsSpeakingRef.current = false;
        setTtsPlaying(false);
      }
    };

    utterance.onerror = (e) => {
      if (!isTtsSpeakingRef.current) return;
      console.error('TTS chunk error:', e);
      ttsIndexRef.current += 1;
      if (ttsIndexRef.current < chunks.length) {
        playTtsChunkSequence(speed);
      } else {
        isTtsSpeakingRef.current = false;
        setTtsPlaying(false);
      }
    };

    utteranceRef.current = utterance;
    synth.resume();
    synth.speak(utterance);
  };

  const startTtsSpeech = async () => {
    if (!synthRef.current) {
      toast.error('Áudio-leitura não suportada neste navegador.');
      return;
    }

    if (!chapterContent) return;

    isTtsSpeakingRef.current = false;
    synthRef.current.cancel();
    await new Promise(resolve => setTimeout(resolve, 80));

    ttsChunksRef.current = splitTextIntoSentenceChunks(chapterContent);
    ttsIndexRef.current = 0;
    isTtsSpeakingRef.current = true;
    setTtsPlaying(true);

    await playTtsChunkSequence(ttsSpeed);

    if (isTtsSpeakingRef.current) {
      toast.success('Áudio-Leitura em Português Iniciada', {
        description: `A ler o Capítulo ${currentChapterNumero}.`
      });
    }
  };

  const toggleTtsSpeech = async () => {
    if (!synthRef.current) {
      toast.error('Áudio-leitura não suportada neste navegador.');
      return;
    }

    if (ttsPlaying) {
      isTtsSpeakingRef.current = false;
      synthRef.current.cancel();
      setTtsPlaying(false);
      toast.info('Áudio-Leitura Pausada');
    } else {
      await startTtsSpeech();
    }
  };

  const handleChangeTtsSpeed = (speed: number) => {
    setTtsSpeed(speed);
    if (ttsPlaying && synthRef.current && chapterContent) {
      isTtsSpeakingRef.current = false;
      synthRef.current.cancel();
      isTtsSpeakingRef.current = true;
      void playTtsChunkSequence(speed);
    }
  };

  // Volta ao início do capítulo. No computador quem rola é a área de leitura;
  // no telemóvel pode ser a própria página — repõem-se as duas.
  const scrollToTop = () => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      if (contentRef.current) contentRef.current.scrollTop = 0;
      window.scrollTo(0, 0);
    });
  };

  const handleSelectChapter = async (chNum: number) => {
    const freeAccess = subCareerKey ? chNum === 1 : freeChapterNumbers.includes(chNum);
    if (!isPremium && !freeAccess) {
      setShowPremiumUpgradeModal(true);
      toast.error('Recurso Exclusivo Premium', {
        description: `O Capítulo ${chNum} requer uma subscrição Premium ativa.`,
        action: {
          label: 'Ver Planos',
          onClick: () => router.push('/premium-access-payment-screen')
        }
      });
      return;
    }

    // Try sub-career content first
    if (subCareerKey) {
      const subChapter = await fetchChapterContent(contestId, chNum, subCareerKey);
      if (subChapter) {
        isTtsSpeakingRef.current = false;
        if (synthRef.current) synthRef.current.cancel();
        setTtsPlaying(false);
        setCurrentChapterNumero(chNum);
        setChapterContent(subChapter.conteudo);
        setChapterPreview(subChapter.preview ?? null);
        setCurrentChapter({
          id: subChapter.id,
          numero: subChapter.numero,
          titulo: subChapter.titulo,
          duracao: subChapter.duracao,
          concluido: false,
          atual: true
        });
        setShowQuiz(false);
        setReadingProgress(0);
        scrollToTop();
        return;
      }
    }

    // Fallback: generic contest content
    const nextChapterData = await fetchChapterContent(contestId, chNum);
    if (nextChapterData) {
      isTtsSpeakingRef.current = false;
      if (synthRef.current) synthRef.current.cancel();
      setTtsPlaying(false);
      setCurrentChapterNumero(chNum);
      setChapterContent(nextChapterData.conteudo);
      setChapterPreview(nextChapterData.preview ?? null);
      setCurrentChapter({
        id: nextChapterData.id,
        numero: nextChapterData.numero,
        titulo: nextChapterData.titulo,
        duracao: nextChapterData.duracao,
        concluido: false,
        atual: true
      });
      setShowQuiz(false);
      setReadingProgress(0);
      scrollToTop();
      return;
    }

    // Alguns editais já listam o capítulo antes de o conteúdo detalhado ser
    // publicado. Ainda assim, a navegação deve avançar e mostrar o capítulo.
    const listedChapter = chapters.find(chapter => chapter.numero === chNum);
    if (listedChapter) {
      isTtsSpeakingRef.current = false;
      if (synthRef.current) synthRef.current.cancel();
      setTtsPlaying(false);
      setCurrentChapterNumero(chNum);
      setCurrentChapter({ ...listedChapter, atual: true });
      setChapterPreview(null);
      setChapterContent(`**${listedChapter.titulo}**\n\nO conteúdo deste capítulo está a ser preparado. Consulte o material oficial do edital e volte em breve para continuar o estudo.`);
      setShowQuiz(false);
      setReadingProgress(0);
      scrollToTop();
    }
  };

  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState<StudyNote[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_study_notes');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return Array.isArray(parsed)
            ? parsed.filter((note: StudyNote) => !['note-1', 'note-2'].includes(note.id))
            : [];
        } catch (e) {
          console.error(e);
        }
      }
    }
    return [];
  });
  const [currentNoteText, setCurrentNoteText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingUnsupported, setRecordingUnsupported] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // Sync notes to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_study_notes', JSON.stringify(notes));
    }
  }, [notes]);

  const handleSaveNote = () => {
    if (!currentNoteText.trim()) return;

    if (editingNoteId) {
      setNotes(prev => prev.map(n => n.id === editingNoteId ? {
        ...n,
        texto: currentNoteText,
        data: new Date().toLocaleString('pt-PT')
      } : n));
      setEditingNoteId(null);
    } else {
      const newNote: StudyNote = {
        id: `note-${Date.now()}`,
        capituloId: currentChapter?.id ?? `cap-${currentChapterNumero}`,
        capituloTitulo: currentChapter?.titulo ?? 'Capítulo atual',
        texto: currentNoteText,
        data: new Date().toLocaleString('pt-PT')
      };
      setNotes(prev => [newNote, ...prev]);
    }
    setCurrentNoteText('');
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (editingNoteId === id) {
      setEditingNoteId(null);
      setCurrentNoteText('');
    }
  };

  const handleEditNote = (note: StudyNote) => {
    setEditingNoteId(note.id);
    setCurrentNoteText(note.texto);
    setNotesOpen(true);
  };

  const handleCopyToClipboard = (note: StudyNote) => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(note.texto);
      setCopiedNoteId(note.id);
      setTimeout(() => setCopiedNoteId(null), 2000);
    }
  };

  // Web Speech API initialization & toggle
  const SpeechRecognitionAPI = typeof window !== 'undefined'
    ? ((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).webkitSpeechRecognition) as new () => ISpeechRecognition
    : null;

  const startRecording = () => {
    setRecordingError(null);
    setRecordingUnsupported(false);

    if (!SpeechRecognitionAPI) {
      setRecordingUnsupported(true);
      return;
    }

    try {
      if (!recognitionRef.current) {
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'pt-PT';

        recognition.onstart = () => {
          setIsRecording(true);
        };

        recognition.onresult = (event: { resultIndex: number; results: { length: number;[index: number]: { isFinal: boolean;[index: number]: { transcript: string } } } }) => {
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setCurrentNoteText(prev => {
              const separator = prev && !prev.endsWith(' ') ? ' ' : '';
              return prev + separator + finalTranscript;
            });
          }
        };

        recognition.onerror = (event: { error: string }) => {
          console.error('Speech recognition error', event);
          if (event.error === 'not-allowed') {
            setRecordingError('Permissão de microfone negada ou indisponível.');
          } else {
            setRecordingError(`Erro de voz: ${event.error}`);
          }
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }

      recognitionRef.current.start();
    } catch (err) {
      console.error('Error starting recognition', err);
      setRecordingError('Não foi possível iniciar o serviço de voz.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error(err);
      }
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (isSimulating) {
        setIsRecording(false);
        setIsSimulating(false);
      } else {
        stopRecording();
      }
    } else {
      startRecording();
    }
  };

  const handleSimulateSpeech = (text: string) => {
    if (isRecording || isSimulating) return;
    setIsSimulating(true);
    setIsRecording(true);
    setRecordingError(null);
    setRecordingUnsupported(false);

    let index = 0;
    setCurrentNoteText(prev => prev ? prev + ' ' : '');

    const interval = setInterval(() => {
      if (index < text.length) {
        const nextChars = text.slice(index, index + 3);
        setCurrentNoteText(prev => prev + nextChars);
        index += 3;
      } else {
        clearInterval(interval);
        setIsSimulating(false);
        setIsRecording(false);
      }
    }, 45);
  };

  const completedCount = chapters.filter((c) => c.concluido).length;
  const totalCount = chapters.length;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_theme');
      if (saved === 'day' || saved === 'night' || saved === 'sepia') {
        setTimeout(() => {
          setTheme(saved as ThemeMode);
        }, 0);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_theme', theme);
    }
  }, [theme]);

  // Preferências de leitura (tamanho e tipo de letra) persistentes.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('preparacao_reader_prefs') || 'null') as { fontSize?: number; fontFamily?: FontFamily } | null;
      if (saved) {
        setTimeout(() => {
          if (typeof saved.fontSize === 'number' && saved.fontSize >= 12 && saved.fontSize <= 24) setFontSize(saved.fontSize);
          if (saved.fontFamily === 'sans' || saved.fontFamily === 'serif' || saved.fontFamily === 'dyslexic') setFontFamily(saved.fontFamily);
        }, 0);
      }
    } catch {
      // armazenamento indisponível
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('preparacao_reader_prefs', JSON.stringify({ fontSize, fontFamily }));
    } catch {
      // armazenamento indisponível
    }
  }, [fontSize, fontFamily]);

  // Marcador de leitura: guarda a posição de cada capítulo e retoma-a.
  const positionKey = `preparacao_reader_pos_${contestId}_${subCareerKey ?? 'base'}_${currentChapterNumero}`;
  const positionKeyRef = useRef(positionKey);
  useEffect(() => {
    positionKeyRef.current = positionKey;
  }, [positionKey]);
  const lastPositionSaveRef = useRef(0);

  useEffect(() => {
    if (loading || !chapterContent) return;
    let saved = 0;
    try {
      saved = Number(localStorage.getItem(positionKey)) || 0;
    } catch {
      saved = 0;
    }
    if (saved <= 0.03 || saved >= 0.97) return;
    const frame = requestAnimationFrame(() => {
      const el = contentRef.current;
      if (!el) return;
      el.scrollTo({ top: saved * (el.scrollHeight - el.clientHeight) });
      toast.info('Continuas onde paraste', { description: `${Math.round(saved * 100)}% do capítulo já lido.`, duration: 2500 });
    });
    return () => cancelAnimationFrame(frame);
  }, [chapterContent, loading, positionKey]);

  useEffect(() => {
    const el = contentRef.current;
    function handleScroll() {
      if (!contentRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
      const totalScrollable = scrollHeight - clientHeight;
      if (totalScrollable > 0 && Date.now() - lastPositionSaveRef.current > 800) {
        lastPositionSaveRef.current = Date.now();
        try {
          localStorage.setItem(positionKeyRef.current, String(Math.round((scrollTop / totalScrollable) * 1000) / 1000));
        } catch {
          // armazenamento indisponível
        }
      }
      if (totalScrollable <= 0) {
        setReadingProgress(100);
        setShowQuiz(true);
        return;
      }
      const progress = Math.min(100, Math.max(0, Math.round((scrollTop / totalScrollable) * 100)));
      setReadingProgress(isNaN(progress) ? 0 : progress);
      if (progress >= 80) {
        setShowQuiz(true);
      }
    }

    handleScroll();

    if (el) {
      el.addEventListener('scroll', handleScroll);
    }
    window.addEventListener('scroll', handleScroll);

    return () => {
      if (el) el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [chapterContent, currentChapterNumero, loading]);

  // Sync reading progress & completion status to localStorage
  useEffect(() => {
    if (typeof window === 'undefined' || !currentChapterNumero) return;
    // Aguarda os capítulos do servidor: com a lista vazia nada é gravado,
    // senão um registo completo seria substituído por um vazio/parcial.
    const baseList: ChapterProgress[] = subCareerKey
      ? (contestMeta?.subCareers.find(s => s.key === subCareerKey)?.chapters ?? []).map((chapter, index) => ({
        id: chapter.id,
        numero: chapter.numero,
        titulo: chapter.titulo,
        duracao: chapter.duracao,
        concluido: false,
        atual: index === 0,
        progresso: index === 0 ? 0 : undefined,
      }))
      : (contestMeta?.chapters ?? []).map((chapter, index) => ({
        ...chapter,
        concluido: initialIsPremium ? chapter.concluido : false,
        atual: initialIsPremium ? (chapter.atual ?? false) : index === 0,
        progresso: initialIsPremium && chapter.concluido ? 100 : index === 0 ? 0 : undefined,
      }));
    if (baseList.length === 0) return;
    const key = subCareerKey
      ? `preparacao_chapters_${contestId}_${subCareerKey}`
      : `preparacao_chapters_${contestId}`;
    const saved = localStorage.getItem(key);

    try {
      // The reader can be opened directly, before the student hub has had a
      // chance to create its progress record. Build that record here so that
      // finishing a chapter is never silently lost.
      const parsed = saved ? JSON.parse(saved) : null;
      const savedList = Array.isArray(parsed) ? parsed : [];
      // Merge: preserva o progresso guardado e completa com todos os
      // capítulos actuais (evita registos truncados/parciais).
      const savedByNumero = new Map(savedList.map((c: ChapterProgress) => [c.numero, c]));
      const list = baseList.map((c) => savedByNumero.get(c.numero) ?? c);
      let changed = !Array.isArray(parsed) || savedList.length !== list.length;
      let foundCurrentChapter = false;
      const updated = list.map((c: ChapterProgress) => {
        if (c.numero === currentChapterNumero) {
          foundCurrentChapter = true;
          const newProg = Math.max(c.progresso || 0, readingProgress);
          const isDone = c.concluido || newProg >= 90;
          if (c.progresso !== newProg || c.concluido !== isDone) {
            changed = true;
            return { ...c, progresso: newProg, concluido: isDone };
          }
        }
        return c;
      });

      // Keep the record recoverable even if a chapter exists in the reader
      // but was not present in an older/incomplete saved list.
      if (!foundCurrentChapter) {
        const chapter = baseList.find((item) => item.numero === currentChapterNumero);
        if (chapter) {
          updated.push({
            ...chapter,
            progresso: readingProgress,
            concluido: readingProgress >= 90,
          });
          changed = true;
        }
      }

      if (changed) {
        localStorage.setItem(key, JSON.stringify(updated));
      }

      // Keep the reader's own chapter list consistent immediately as well.
      setChapters((current) => current.map((chapter) => {
        if (chapter.numero !== currentChapterNumero) return chapter;
        const savedChapter = updated.find((item) => item.numero === currentChapterNumero);
        return savedChapter ? { ...chapter, concluido: savedChapter.concluido } : chapter;
      }));
    } catch (e) {
      console.error(e);
    }
  }, [readingProgress, currentChapterNumero, contestId, subCareerKey, initialIsPremium, contestMeta]);

  // Keyboard shortcut for Focus Mode (Esc / F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (e.target as HTMLElement)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }
      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
      } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setFocusMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode]);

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

  // Show premium upsell banner for free users
  const showPremiumBanner = !isPremium && !loading;

  const paragraphs = chapterContent
    .trim()
    .split('\n\n')
    .filter(Boolean);

  // Destaque automático de referências legais (artigos e diplomas).
  const LEGAL_REF = /(\b(?:arts?\.|artigos?)\s*\d+\.?º(?:\s*(?:,|a|e)\s*\d+\.?º)*|\b(?:Lei|Decreto-Lei|Decreto Presidencial|Decreto)\s+n\.º\s*[\dA-Z-]+\/\d{2,4})/g;

  function highlightLegal(text: string, key: string) {
    return text.split(LEGAL_REF).map((piece, i) =>
      i % 2 === 1 ? (
        <mark key={`${key}-ref-${i}`} className="legal-ref rounded px-1 py-px font-600 bg-primary/10 text-primary">
          {piece}
        </mark>
      ) : (
        piece
      ),
    );
  }

  function renderInline(text: string, key: string) {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, pi) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={`${key}-${pi}`} className="font-700 text-foreground">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <React.Fragment key={`${key}-${pi}`}>{highlightLegal(part, `${key}-${pi}`)}</React.Fragment>
      ),
    );
  }

  const sectionHeadings = paragraphs
    .map((text, idx) => ({ text, idx }))
    .filter(({ text }) => text.startsWith('**') && text.endsWith('**') && !text.slice(2, -2).includes('**'))
    .map(({ text, idx }) => ({ idx, title: text.replace(/\*\*/g, '') }));

  function renderParagraph(text: string, idx: number) {
    if (text.startsWith('**') && text.endsWith('**') && !text.slice(2, -2).includes('**')) {
      return (
        <h3
          key={`para-${idx}`}
          id={`sec-${idx}`}
          className="text-lg font-700 text-foreground mt-8 mb-3 scroll-mt-24"
        >
          {text.replace(/\*\*/g, '')}
        </h3>
      );
    }

    // Avisos de exame em destaque.
    if (/^(Atenção|Dica de exame|Não confundir)\b/.test(text)) {
      return (
        <div key={`para-${idx}`} className="mb-5 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 leading-7 text-foreground">
          <span aria-hidden className="mt-0.5 text-amber-600 font-800">!</span>
          <p>{renderInline(text, `para-${idx}`)}</p>
        </div>
      );
    }

    // Parágrafos com linhas "- item" são apresentados como lista.
    const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
    if (lines.some((line) => line.startsWith('- '))) {
      const intro = lines.filter((line) => !line.startsWith('- '));
      const items = lines.filter((line) => line.startsWith('- '));
      return (
        <div key={`para-${idx}`} className="mb-5">
          {intro.map((line, li) => (
            <p key={`intro-${idx}-${li}`} className="mb-2 leading-8 text-foreground/90">
              {renderInline(line, `intro-${idx}-${li}`)}
            </p>
          ))}
          <ul className="space-y-2 pl-1">
            {items.map((line, li) => (
              <li key={`li-${idx}-${li}`} className="flex gap-2.5 leading-7 text-foreground/90">
                <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                <span>{renderInline(line.slice(2), `li-${idx}-${li}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    return (
      <p key={`para-${idx}`} className="mb-5 leading-8 text-foreground/90">
        {renderInline(text, `para-${idx}`)}
      </p>
    );
  }

  return (
    <div className={`h-dvh flex flex-col ${themeClasses[theme]} transition-colors duration-300 relative`}>
      <AnimatePresence>
        {focusMode && (
          <>
            {/* Screen Dimmer Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`fixed inset-0 pointer-events-none z-30 transition-all duration-500 ${dimLevel === 'deep'
                ? 'bg-black/75 backdrop-blur-[2px]'
                : dimLevel === 'soft'
                  ? 'bg-black/40 backdrop-blur-[1px]'
                  : 'bg-transparent'
                }`}
            />

            {/* Floating Focus Mode Bar */}
            <motion.div
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              className="fixed top-3 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-50 bg-card/95 backdrop-blur-md border border-border pl-1.5 pr-1 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-2xl flex items-center gap-2 sm:gap-3"
            >
              {/* Sair do Modo Foco — primeiro e sempre visível (no telemóvel a barra desliza) */}
              <button
                onClick={() => setFocusMode(false)}
                className="order-first sm:order-last bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-700 min-h-9 px-3 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm active:scale-95"
                title="Sair do Modo Foco (Esc)"
              >
                <EyeOff size={14} />
                <span>Sair<span className="hidden sm:inline"> do Foco</span></span>
              </button>
              <div className="flex-1 min-w-0 overflow-x-auto scrollbar-none flex items-center gap-2 sm:gap-3 [&>*]:shrink-0">
              <div className="flex items-center gap-2 border-r border-border pr-2 sm:pr-3 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-800 text-foreground uppercase tracking-wider hidden sm:inline">
                  Modo Foco
                </span>
              </div>

              {/* Minimalist reading progress */}
              <div className="flex items-center gap-1.5 text-xs text-foreground font-600 shrink-0">
                <Clock size={12} className="text-primary" />
                <span>{readingProgress}% lido</span>
              </div>

              {/* Screen Dimmer Level Selector */}
              <div className="flex items-center gap-1 border-l border-r border-border px-1.5 sm:px-2 shrink-0">
                <span className="text-[10px] font-700 text-muted-foreground uppercase mr-1 hidden md:inline">
                  Luz Foco:
                </span>
                <button
                  onClick={() => setDimLevel('none')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-700 transition-colors cursor-pointer ${dimLevel === 'none'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                    }`}
                  title="Modo Normal (Sem escurecimento do fundo)"
                >
                  Claro
                </button>
                <button
                  onClick={() => setDimLevel('soft')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-700 transition-colors cursor-pointer ${dimLevel === 'soft'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                    }`}
                  title="Escurecimento Suave do Fundo"
                >
                  Suave
                </button>
                <button
                  onClick={() => setDimLevel('deep')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-700 transition-colors cursor-pointer ${dimLevel === 'deep'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                    }`}
                  title="Escurecimento Intenso do Fundo"
                >
                  Intenso
                </button>
              </div>

              {/* Quick controls */}
              <div className="flex items-center gap-1 border-r border-border pr-1.5 sm:pr-2 shrink-0">
                <button
                  onClick={() => setTheme(theme === 'day' ? 'night' : theme === 'night' ? 'sepia' : 'day')}
                  className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="Alternar Tema (Dia / Noite / Sépia)"
                >
                  {theme === 'day' ? <Sun size={14} /> : theme === 'night' ? <Moon size={14} /> : <Coffee size={14} />}
                </button>

                <button
                  onClick={() => setFontSize(Math.max(12, fontSize - 1))}
                  className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="Diminuir texto"
                >
                  <ZoomOut size={14} />
                </button>

                <button
                  onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                  className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="Aumentar texto"
                >
                  <ZoomIn size={14} />
                </button>

                <button
                  onClick={toggleTtsSpeech}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${ttsPlaying ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  title="Leitura em voz alta (Português)"
                >
                  {ttsPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
              </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Top Nav */}
      {!focusMode && (
        <header className="sticky top-0 z-40 bg-card border-b border-border shadow-card">
          <div className="flex items-center h-14 px-2 sm:px-5 gap-1 sm:gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer shrink-0"
              aria-label="Voltar"
            >
              <ArrowLeft size={18} className="text-muted-foreground" />
            </button>

            <div className="flex items-center gap-2 shrink-0 cursor-pointer">
              <AppLogo size={28} onClick={() => router.push('/smart-reader-interface')} />
              <div className="hidden sm:block">
                <p className="text-xs text-muted-foreground leading-none">{contestInfo?.sigla || 'MININT'} · {contestInfo?.area || 'Função Pública'}</p>
                <p className="text-sm font-600 text-foreground leading-tight truncate max-w-55">
                  {currentChapter ? `Cap. ${currentChapter.numero} — ${currentChapter.titulo}` : 'A carregar...'}
                </p>
              </div>
            </div>

            {/* Acções: no telemóvel deslizam na horizontal (nada fica sobreposto). */}
            <div className="relative flex-1 min-w-0">
            <div className="overflow-x-auto scrollbar-none overscroll-x-contain">
            <div className="flex items-center gap-1 sm:gap-3 w-max ml-auto pr-5 sm:pr-0 [&>*]:shrink-0">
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
              onClick={toggleBookmarkChapter}
              className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              aria-label={isCurrentBookmarked ? 'Remover marcador' : 'Adicionar marcador'}
              title={isCurrentBookmarked ? 'Remover dos Favoritos' : 'Guardar nos Favoritos'}
            >
              {isCurrentBookmarked ? (
                <BookmarkCheck size={18} className="text-primary fill-primary/20" />
              ) : (
                <Bookmark size={18} className="text-muted-foreground" />
              )}
            </button>

            <button
              onClick={() => router.push('/favoritos')}
              className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              aria-label="Os Meus Favoritos"
              title="Os Meus Favoritos"
            >
              <BookMarked size={18} className="text-muted-foreground" />
            </button>

            <button
              onClick={() => setShowAccessibility(!showAccessibility)}
              className={`p-2 rounded-lg transition-colors ${showAccessibility ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'}`}
              aria-label="Ferramentas de acessibilidade"
            >
              <Settings2 size={18} />
            </button>

            <ThemeToggle onChange={(t) => setTheme(t as ThemeMode)} className="hidden sm:flex" />

            <button
              id="export-pdf-toolbar-btn"
              onClick={() => {
                setExportPdfOpen(true);
                setSidebarOpen(false);
                setShowAccessibility(false);
              }}
              className="p-2 rounded-lg hover:bg-muted text-primary hover:text-primary transition-colors cursor-pointer"
              aria-label="Exportar PDF e Imprimir"
              title="Exportar artigos resumidos e notas em PDF para impressão"
            >
              <Printer size={18} />
            </button>

            <button
              onClick={() => {
                setNotesOpen(!notesOpen);
                setSidebarOpen(false);
                setShowAccessibility(false);
              }}
              className={`p-2 rounded-lg transition-colors ${notesOpen ? 'bg-primary text-primary-foreground font-700' : 'hover:bg-muted text-muted-foreground'}`}
              aria-label="Anotações e Reflexões"
              title="Anotações e Reflexões"
            >
              <FileText size={18} />
            </button>

            <button
              id="toggle-focus-mode-btn"
              onClick={() => {
                setFocusMode(true);
                setSidebarOpen(false);
                setShowAccessibility(false);
              }}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Ativar Modo Foco"
              title="Ativar Modo Foco (Ocultar distrações)"
            >
              <Eye size={18} />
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
            </div>
            {/* Indica que há mais botões para a direita (só no telemóvel). */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-card to-transparent sm:hidden" />
            </div>
          </div>
        </header>
      )}

      {/* Accessibility Panel */}
      {showAccessibility && (
        <div className="fixed top-14 right-3 sm:right-5 z-50 w-72 bg-card border border-border rounded-[8px] shadow-modal p-4 animate-scale-in">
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
            <ThemeToggle onChange={(t) => setTheme(t as ThemeMode)} className="w-full justify-between" />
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
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all border ${fontFamily === f.key
                    ? 'bg-primary/10 border-primary text-primary' : 'border-transparent hover:bg-muted text-foreground'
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

          {/* Focus Mode Section */}
          <div className="mb-4 pb-4 border-b border-border/60">
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">Ambiente de Estudo</p>
            <button
              id="access-focus-mode-btn"
              onClick={() => {
                setFocusMode(true);
                setSidebarOpen(false);
                setShowAccessibility(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-700 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Eye size={14} />
                <span>Entrar em Modo Foco</span>
              </div>
              <Sparkles size={12} className="text-primary animate-pulse" />
            </button>
          </div>

          {/* TTS */}
          <div>
            <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-2">
              Leitura em Voz Alta (Português)
            </p>
            <div className="bg-muted rounded-xl p-3">
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={toggleTtsSpeech}
                  className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
                  title={ttsPlaying ? 'Pausar leitura' : 'Ouvir capítulo em Português'}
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

              <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto whitespace-nowrap">
                <span className="text-xs text-muted-foreground shrink-0">Velocidade:</span>
                {speeds.map((s) => (
                  <button
                    key={`speed-${s}`}
                    onClick={() => handleChangeTtsSpeed(s)}
                    className={`text-xs px-1.5 py-0.5 rounded font-500 transition-all cursor-pointer shrink-0 ${ttsSpeed === s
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
          className={`fixed inset-y-0 left-0 z-30 w-72 bg-card border-r border-border flex flex-col transition-transform duration-300 ease-in-out pt-14 ${sidebarOpen && !focusMode ? 'translate-x-0' : '-translate-x-full'
            } ${focusMode
              ? 'hidden pointer-events-none'
              : 'lg:relative lg:translate-x-0 lg:pt-0 lg:flex'
            } ${!focusMode && !sidebarOpen ? 'lg:hidden xl:flex' : ''
            }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <p className="text-xs text-muted-foreground">{contestInfo?.sigla || 'MININT'} — {contestInfo?.area || 'Função Pública'}</p>
              <p className="font-600 text-sm text-foreground">Índice de Capítulos</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <X size={15} className="text-muted-foreground" />
            </button>
          </div>

          {/* Percurso: matérias do concurso ou capítulos da área escolhida */}
          {areaSubCareerKey && (
            <div role="tablist" aria-label="Percurso de estudo" className="mx-4 mt-3 grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-lg">
              {([
                { value: 'core' as const, label: `Matérias ${contestInfo?.sigla || ''}`.trim() },
                { value: 'area' as const, label: 'A minha área' },
              ]).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={studyTrack === option.value}
                  onClick={() => {
                    if (studyTrack === option.value) return;
                    writeStudyTrack(contestId, option.value);
                    // Recarrega com a nova lista de capítulos, a partir do 1.º.
                    window.location.replace('/smart-reader-interface?capitulo=1');
                  }}
                  className={`min-h-10 rounded-md text-xs font-700 ${studyTrack === option.value ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}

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
                <span>5 dias seguidos</span>
              </div>
            </div>
          </div>

          {/* Chapter list */}
          <nav className="flex-1 overflow-y-auto py-2">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                onClick={() => handleSelectChapter(ch.numero)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${ch.atual
                  ? 'bg-primary/10 border-r-2 border-primary'
                  : ch.bloqueado
                    ? 'opacity-60 hover:bg-amber-500/10' : 'hover:bg-muted'
                  }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${ch.concluido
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
                    className={`text-xs leading-snug ${ch.atual ? 'font-600 text-primary' : ch.concluido ? 'text-muted-foreground' : 'text-foreground'
                      }`}
                  >
                    {ch.titulo}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock size={9} className="text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">{ch.duracao}</span>
                    {bookmarkedChapters.includes(ch.numero) && (
                      <span className="inline-flex items-center text-primary text-[10px] font-700">
                        <BookmarkCheck size={11} className="mr-0.5" /> Marcado
                      </span>
                    )}
                    {ch.bloqueado && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-500 font-500"><Lock size={11} /> Premium</span>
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
              Desbloquear Capítulos Premium
            </button>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && !focusMode && (
          <div
            className="fixed inset-0 z-20 bg-foreground/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main reading area */}
        <main
          ref={contentRef}
          className={`flex-1 overflow-y-auto relative ${focusMode ? 'pt-16 sm:pt-20 z-40' : 'z-10'}`}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-8 xl:px-12 py-8 sm:py-12">
            {/* Chapter header */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-600 text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  Capítulo {currentChapterNumero}
                </span>
                <span className="text-xs text-muted-foreground">{currentChapter?.duracao || '15 min'} de leitura</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{contestInfo?.sigla || 'MININT'} · {contestInfo?.area || 'Função Pública'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-800 text-foreground mb-4 leading-tight">
                {currentChapter?.titulo || 'A carregar...'}
              </h1>
              <p className="text-muted-foreground text-base leading-relaxed">
                {contestInfo?.sigla || 'MININT'} — Capítulo {currentChapterNumero}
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

            {/* Premium upsell banner for free users */}
            {showPremiumBanner && (
              <div className="mb-8 p-5 bg-linear-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/20 rounded-[8px] relative overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--primary)_0%,transparent_60%)] opacity-5" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-sm font-700 text-foreground">Só falta desbloquear o acesso completo!</p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    {freeChapterNumbers.length > 1 ? (
                      <>
                        No plano gratuito lês o <strong className="text-foreground font-600">início das {freeChapterNumbers.length} matérias</strong>.
                        Com o Premium lês os <strong className="text-foreground font-600">{chapters.length} capítulos completos</strong>,
                        com simulados e todas as perguntas comentadas.
                      </>
                    ) : (
                      <>
                        No plano gratuito lês o <strong className="text-foreground font-600">1.º capítulo</strong>.
                        Com o Premium lês os <strong className="text-foreground font-600">{chapters.length} capítulos</strong>,
                        com simulados e todas as perguntas comentadas.
                      </>
                    )}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => router.push('/premium-access-payment-screen')}
                      className="flex items-center gap-2 bg-primary text-primary-foreground text-xs font-700 px-4 py-2.5 rounded-xl hover:opacity-90 transition-all active:scale-95 shadow-sm"
                    >
                      <Sparkles size={14} />
                      Desbloquear Premium — {PREMIUM_PRICE}
                    </button>
                  </div>
                </div>
                {/* Progress indicator showing how many chapters are locked */}
                <div className="mt-3 pt-3 border-t border-primary/10">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                    <span>
                      {freeChapterNumbers.length > 1 ? 'Com pré-visualização grátis: ' : 'Capítulos grátis: '}
                      <strong className="text-foreground">{Math.min(freeChapterNumbers.length, chapters.length)}</strong> de <strong className="text-foreground">{chapters.length}</strong>
                    </span>
                    <span className="text-primary font-600">Premium: tudo completo</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${(Math.min(freeChapterNumbers.length, chapters.length) / Math.max(chapters.length, 1)) * 100}%` }} />
                  </div>
                </div>
              </div>
            )}

            {/* Índice do capítulo: salto rápido para cada secção */}
            {sectionHeadings.length >= 3 && (
              <details className="mb-6 rounded-xl border border-border bg-card/60 text-sm">
                <summary className="cursor-pointer select-none px-4 py-3 font-700 text-foreground min-h-11 flex items-center">
                  Neste capítulo ({sectionHeadings.length} secções)
                </summary>
                <ol className="px-4 pb-3 space-y-1">
                  {sectionHeadings.map((heading) => (
                    <li key={heading.idx}>
                      <button
                        type="button"
                        onClick={() => document.getElementById(`sec-${heading.idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        className="w-full text-left py-2 text-muted-foreground hover:text-primary"
                      >
                        {heading.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
            )}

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
                    className="absolute text-primary/4 text-xs font-500 whitespace-nowrap"
                    style={{
                      top: `${i * 14}%`,
                      left: '-10%',
                      transform: 'rotate(-35deg)',
                      fontSize: '11px',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Preparação Inteligente · Material de estudo
                  </div>
                ))}
              </div>

              <div className="relative z-10">
                {paragraphs.map((p, i) => renderParagraph(p, i))}
                {chapterPreview && !isPremium && (
                  <div className="relative mt-2">
                    {/* Fim da pré-visualização: esbatimento + secções bloqueadas */}
                    <div aria-hidden className="pointer-events-none absolute -top-24 inset-x-0 h-24 bg-gradient-to-b from-transparent to-background" />
                    <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5 not-prose">
                      <p className="text-xs font-800 uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Lock size={13} /> Fim da pré-visualização gratuita
                      </p>
                      {chapterPreview.lockedSections.length > 0 && (
                        <>
                          <p className="mt-2 text-base font-800 text-foreground">
                            Ainda faltam {chapterPreview.lockedSections.length} {chapterPreview.lockedSections.length === 1 ? 'secção' : 'secções'} deste capítulo:
                          </p>
                          <ul className="mt-3 space-y-2">
                            {chapterPreview.lockedSections.slice(0, 6).map((title) => (
                              <li key={title} className="flex items-start gap-2.5 text-sm text-foreground/85">
                                <Lock size={14} className="mt-1 shrink-0 text-muted-foreground" />
                                <span>{title}</span>
                              </li>
                            ))}
                          </ul>
                          {chapterPreview.lockedSections.length > 6 && (
                            <p className="mt-2 text-sm text-muted-foreground">e mais {chapterPreview.lockedSections.length - 6} secções.</p>
                          )}
                        </>
                      )}
                      <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                        Com o Premium lês as matérias completas, treinas com todas as perguntas comentadas e estudas sem internet, sem gastar dados.
                      </p>
                      <button
                        type="button"
                        onClick={() => router.push('/premium-access-payment-screen')}
                        className="mt-4 w-full min-h-12 rounded-xl bg-primary text-primary-foreground text-sm font-800"
                      >
                        Desbloquear o capítulo completo
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push('/simulado')}
                        className="mt-2 w-full min-h-11 rounded-xl border border-border text-sm font-700 text-foreground"
                      >
                        Primeiro, fazer o diagnóstico grátis
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Chapter navigation */}
            <div className="flex items-center justify-between mt-12 pt-8 border-t border-border">
              <button
                disabled={currentChapterNumero <= 1}
                onClick={() => {
                  const prevNum = Math.max(1, currentChapterNumero - 1);
                  handleSelectChapter(prevNum);
                }}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <div className="text-left hidden sm:block">
                  <p className="text-xs text-muted-foreground">Capítulo anterior</p>
                  <p className="font-500 text-foreground text-sm">
                    {currentChapterNumero > 1 ? `Cap. ${currentChapterNumero - 1}` : '—'}
                  </p>
                </div>
                <span className="sm:hidden">Anterior</span>
              </button>

              <div className="text-center">
                <ProgressRing value={readingProgress} size={48} />
              </div>

              <button
                onClick={() => {
                  const nextNum = currentChapterNumero + 1;
                  handleSelectChapter(nextNum);
                }}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group text-right cursor-pointer"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">Próximo capítulo</p>
                  <p className="font-500 text-foreground text-sm">Cap. {currentChapterNumero + 1}</p>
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
                <ReaderQuiz
                  contestId={contestId}
                  chapterId={currentChapter?.id || `cap-${String(currentChapterNumero).padStart(2, '0')}`}
                  chapterTitle={currentChapter?.titulo}
                  subCareerKey={subCareerKey}
                  initialIsPremium={isPremium}
                  onComplete={() => handleSelectChapter(currentChapterNumero + 1)}
                />
              </div>
            )}

            {!showQuiz && (
              <div className="mt-12 p-5 bg-muted/50 border border-border rounded-[8px] text-center">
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

        {/* Overlay for mobile notes sidebar */}
        {notesOpen && !focusMode && (
          <div
            className="fixed inset-0 z-20 bg-foreground/30 xl:hidden"
            onClick={() => setNotesOpen(false)}
          />
        )}

        {/* Right Sidebar - Study Notes */}
        <aside
          className={`fixed inset-y-0 right-0 z-30 w-80 sm:w-96 bg-card border-l border-border flex flex-col transition-transform duration-300 ease-in-out pt-14 ${notesOpen && !focusMode ? 'translate-x-0' : 'translate-x-full'
            } ${focusMode
              ? 'hidden pointer-events-none'
              : 'xl:relative xl:translate-x-0 xl:pt-0 xl:flex'
            } ${!focusMode && !notesOpen ? 'xl:hidden' : ''
            }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-primary" />
              <p className="font-600 text-sm text-foreground">Anotações & Reflexões</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setExportPdfOpen(true)}
                className="flex items-center gap-1 text-[11px] font-700 bg-primary/10 text-primary hover:bg-primary/20 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                title="Exportar notas e resumo em PDF"
              >
                <Printer size={13} />
                <span>PDF</span>
              </button>
              <button
                onClick={() => setNotesOpen(false)}
                className="xl:hidden p-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              >
                <X size={15} className="text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Quick Stats/Dica */}
          <div className="px-4 py-2 bg-primary/5 border-b border-border text-[11px] text-muted-foreground flex items-center gap-2">
            <Sparkles size={11} className="text-primary animate-pulse" />
            <span>Grave reflexões em voz alta enquanto lê para memorização ativa!</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Note Editor Area */}
            <div className="space-y-3 bg-muted/40 p-3 rounded-xl border border-border">
              <div className="flex items-center justify-between">
                <span className="text-xs font-700 text-foreground">
                  {editingNoteId ? 'Editar Reflexão' : 'Nova Reflexão'}
                </span>
                {editingNoteId && (
                  <button
                    onClick={() => {
                      setEditingNoteId(null);
                      setCurrentNoteText('');
                    }}
                    className="text-[10px] font-600 text-red-500 hover:underline cursor-pointer"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <div className="relative">
                <textarea
                  value={currentNoteText}
                  onChange={(e) => setCurrentNoteText(e.target.value)}
                  placeholder="Escreva ou dite aqui a sua reflexão sobre o texto..."
                  className="w-full h-28 bg-card border border-border rounded-xl p-3 text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground resize-none"
                />

                {/* Voice-to-Text active recording cover overlay */}
                {isRecording && (
                  <div className="absolute inset-0 bg-background/95 rounded-xl flex flex-col items-center justify-center p-3 animate-fade-in text-center space-y-2 z-10 border border-red-500/20">
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                      <span className="text-xs font-700 text-red-500 uppercase tracking-wider animate-pulse">
                        {isSimulating ? 'A simular ditado...' : 'A ouvir voz...'}
                      </span>
                    </div>

                    {/* Simulated Voice Audio Wave Visualizer */}
                    <div className="flex items-end gap-1 h-6">
                      {[1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 5, 3, 2, 1].map((h, i) => (
                        <div
                          key={`mic-wave-${i}`}
                          className="w-0.75 bg-red-500 rounded-full"
                          style={{
                            height: `${h * 4}px`,
                            animation: 'pulse 1s infinite',
                            animationDelay: `${i * 0.05}s`
                          }}
                        />
                      ))}
                    </div>

                    <p className="text-[10px] text-muted-foreground px-4 line-clamp-2 italic font-500">
                      {currentNoteText || 'Fale agora. O que disser será transcrito...'}
                    </p>

                    <button
                      onClick={toggleRecording}
                      className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-700 px-3 py-1 rounded-full shadow-sm active:scale-95 transition-all cursor-pointer"
                    >
                      Parar de Ditar
                    </button>
                  </div>
                )}
              </div>

              {recordingError && (
                <div className="text-[10px] text-red-500 bg-red-500/5 p-2 rounded-lg border border-red-500/10 flex items-start gap-1">
                  <AlertCircle size={10} className="mt-0.5 shrink-0" />
                  <span>{recordingError}</span>
                </div>
              )}

              {recordingUnsupported && (
                <div className="text-[10px] text-amber-600 bg-amber-500/5 p-2 rounded-lg border border-amber-500/10 space-y-1">
                  <p>O reconhecimento de voz do navegador está desativado ou sem suporte no iframe.</p>
                  <p className="text-[9px] text-muted-foreground">Utilize a simulação de voz abaixo para testar.</p>
                </div>
              )}

              {/* Dictation Control & Actions */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={toggleRecording}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-700 border transition-all cursor-pointer ${isRecording
                      ? 'bg-red-500 border-red-500 text-white animate-pulse shadow-md'
                      : 'bg-primary/10 border-primary/20 text-primary hover:bg-primary/15'
                      }`}
                    title="Ditar reflexão em voz alta (Voice-to-Text)"
                  >
                    {isRecording ? <MicOff size={11} /> : <Mic size={11} />}
                    <span>{isRecording ? 'A Gravar...' : 'Ditar Nota'}</span>
                  </button>

                  {/* Simulation Helper Trigger */}
                  <div className="relative group">
                    <button
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-600 border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                      title="Simular reflexão por voz"
                    >
                      <RefreshCw size={10} className="text-primary" />
                      <span>Simular Voz</span>
                    </button>

                    {/* Simulated Speech Choices Dropdown */}
                    <div className="absolute left-0 bottom-full mb-1 w-64 bg-card border border-border rounded-xl shadow-xl p-2 hidden group-hover:block hover:block z-20 space-y-1">
                      <p className="text-[9px] font-700 text-muted-foreground uppercase tracking-wider px-2 py-1 border-b border-border/60">
                        Selecione para simular ditado:
                      </p>
                      {[
                        { text: "Compreendo agora os direitos à remuneração e à formação profissional garantidos pelo Estado.", label: "Direitos Fundamentais" },
                        { text: "O dever de sigilo profissional do funcionário público angolano continua ativo mesmo após cessar as funções.", label: "Dever de Sigilo" },
                        { text: "A lei estabelece incompatibilidades no exercício de funções para garantir total imparcialidade.", label: "Incompatibilidades" },
                        { text: "Todos os funcionários têm direito a condições que garantam a sua segurança, saúde física e psicológica.", label: "Higiene e Segurança" }
                      ].map((item, idx) => (
                        <button
                          key={`sim-${idx}`}
                          onClick={() => handleSimulateSpeech(item.text)}
                          className="w-full text-left text-[10px] px-2 py-1.5 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors text-foreground block font-500 truncate"
                          title={item.text}
                        >
                          <Mic size={12} className="inline mr-1" /> <strong className="font-600">{item.label}</strong>: {item.text}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSaveNote}
                  disabled={!currentNoteText.trim() || isRecording}
                  className="flex items-center gap-1 bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed text-[10px] font-700 px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer shadow-sm"
                >
                  <Save size={11} />
                  <span>{editingNoteId ? 'Atualizar' : 'Salvar'}</span>
                </button>
              </div>
            </div>

            {/* List of Saved Notes */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-700 text-foreground flex items-center justify-between">
                <span>Histórico de Reflexões</span>
                <span className="text-[10px] font-500 text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                  {notes.length} salvas
                </span>
              </h4>

              {notes.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-border rounded-xl p-4 bg-muted/20">
                  <FileText size={18} className="mx-auto text-muted-foreground mb-1.5 opacity-60" />
                  <p className="text-[11px] text-muted-foreground font-500">Sem reflexões salvas para este capítulo.</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Use o microfone acima para ditar a sua primeira reflexão!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="group border border-border hover:border-primary/20 rounded-xl p-3 bg-card hover:bg-primary/1 transition-all relative space-y-2 overflow-hidden text-foreground"
                    >
                      <div className="flex items-center justify-between text-[9px] text-muted-foreground">
                        <span className="font-600 text-primary bg-primary/5 px-1.5 py-0.5 rounded-md">
                          {note.capituloTitulo}
                        </span>
                        <span>{note.data}</span>
                      </div>

                      <p className="text-[11px] leading-relaxed wrap-break-word font-500 whitespace-pre-line text-foreground/90">
                        {note.texto}
                      </p>

                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity pt-1 border-t border-border/40">
                        <button
                          onClick={() => handleCopyToClipboard(note)}
                          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                          title="Copiar para área de transferência"
                        >
                          {copiedNoteId === note.id ? (
                            <Check size={11} className="text-green-600" />
                          ) : (
                            <Copy size={11} />
                          )}
                        </button>
                        <button
                          onClick={() => handleEditNote(note)}
                          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                          title="Editar reflexão"
                        >
                          <Edit size={11} />
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-red-500 transition-all cursor-pointer"
                          title="Excluir reflexão"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Floating quick Focus Mode toggle button when inactive */}
      {!focusMode && (
        <button
          id="floating-focus-mode-toggle"
          onClick={() => {
            setFocusMode(true);
            setSidebarOpen(false);
            setShowAccessibility(false);
            setNotesOpen(false);
          }}
          className="fixed bottom-float right-4 md:right-6 z-40 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-700 px-3.5 py-2.5 rounded-full shadow-2xl border border-primary/20 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Ativar Modo Foco (Ocultar distrações e escurecer o fundo)"
        >
          <Eye size={15} className="group-hover:rotate-12 transition-transform" />
          <span className="hidden sm:inline">Modo Foco</span>
          <span className="text-[10px] bg-primary-foreground/20 px-1.5 py-0.5 rounded font-mono">F</span>
        </button>
      )}
      {/* Export PDF Modal */}
      <ExportPdfModal
        isOpen={exportPdfOpen}
        onClose={() => setExportPdfOpen(false)}
        chapterTitle={currentChapter?.titulo ?? 'Capítulo atual'}
        chapterSubtitle={`${contestInfo?.sigla ?? contestId} · Material de estudo`}
        chapterContentText={chapterContent}
        notes={notes}
      />
    </div>
  );
}
