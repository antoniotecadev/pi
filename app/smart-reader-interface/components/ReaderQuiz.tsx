'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw, Lock, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getContestQuizQuestions, getContestSubCareerQuizzes } from '@/data/contest-materials';
import type { SubCareerQuizQuestion } from '@/data/sub-career-content';
import { isPremiumActive } from '@/lib/premium';

interface Question {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  trecho: string;
}

interface ReaderQuizProps {
  contestId?: string;
  chapterId?: string;
  subCareerKey?: string;
}

type AnswerState = 'unanswered' | 'correct' | 'wrong';

export default function ReaderQuiz({ contestId = 'minint', chapterId = 'cap-01', subCareerKey }: ReaderQuizProps) {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [states, setStates] = useState<Record<string, AnswerState>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const premium = isPremiumActive();
    setIsPremium(premium);
    // Prefer sub-career quizzes if subCareerKey is provided
    let loadedQuestions: Question[] = [];
    if (subCareerKey) {
      const subQuizzes = getContestSubCareerQuizzes(contestId, subCareerKey);
      loadedQuestions = subQuizzes.map(q => ({
        id: q.id,
        pergunta: q.pergunta,
        opcoes: q.opcoes,
        correta: q.correta,
        explicacao: q.explicacao,
        trecho: '',
      }));
    }
    if (loadedQuestions.length === 0) {
      loadedQuestions = getContestQuizQuestions(contestId, chapterId);
    }
    if (loadedQuestions && loadedQuestions.length > 0) {
      // Free users: limit to 2 questions
      const limitedQuestions = premium ? loadedQuestions : loadedQuestions.slice(0, 2);
      setQuestions(limitedQuestions);
    }
    setLoading(false);
  }, [contestId, chapterId, subCareerKey]);

  const q = questions[currentQ];
  const totalCorrect = Object.entries(states).filter(([, v]) => v === 'correct').length;

  function handleAnswer(qId: string, optId: string, correta: string) {
    if (answers[qId]) return;
    const isCorrect = optId === correta;
    setAnswers((prev) => ({ ...prev, [qId]: optId }));
    setStates((prev) => ({ ...prev, [qId]: isCorrect ? 'correct' : 'wrong' }));
    if (!isCorrect) {
      setTimeout(() => {
        setShowExplanation((prev) => ({ ...prev, [qId]: true }));
      }, 500);
    }
  }

  function handleNext() {
    if (currentQ < questions.length - 1) {
      setCurrentQ((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  }

  function handleReset() {
    setCurrentQ(0);
    setAnswers({});
    setStates({});
    setShowExplanation({});
    setFinished(false);
  }

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-card">
        <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-muted-foreground">A carregar perguntas...</p>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-card">
        <p className="text-sm text-muted-foreground">Nenhuma pergunta disponível para este capítulo.</p>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((totalCorrect / questions.length) * 100);
    const passed = pct >= 70;
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-card animate-scale-in">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            passed ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
          }`}
        >
          <Trophy size={28} />
        </div>
        <h3 className="text-xl font-700 text-foreground mb-1">
          {passed ? 'Excelente resultado!' : 'Continue praticando!'}
        </h3>
        <p className="text-muted-foreground text-sm mb-4">
          Acertou {totalCorrect} de {questions.length} perguntas ({pct}%)
        </p>

        <div className="flex items-center justify-center gap-3 mb-6">
          {questions.map((_, i) => (
            <div
              key={`result-q-${i}`}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-700 ${
                states[questions[i].id] === 'correct' ?'bg-green-100 text-green-700' :'bg-red-100 text-red-700'
              }`}
            >
              {states[questions[i].id] === 'correct' ? '✓' : '✗'}
            </div>
          ))}
        </div>

        <div className="h-2 bg-muted rounded-full overflow-hidden mb-6">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              passed ? 'bg-green-500' : 'bg-amber-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-600 text-foreground hover:bg-muted transition-colors"
          >
            <RotateCcw size={14} />
            Refazer Quiz
          </button>
          <button
            onClick={() => router.push('/premium-access-payment-screen')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-600 hover:opacity-90 transition-opacity"
          >
            Próximo Capítulo
            <ArrowRight size={14} />
          </button>
        </div>

        {!passed && (
          <p className="text-xs text-amber-600 mt-4 bg-amber-50 rounded-lg p-3">
            💡 Recomendamos reler o capítulo antes de avançar.
          </p>
        )}

        {/* Premium upsell for free users */}
        {!isPremium && (
          <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Lock size={14} className="text-primary" />
              <p className="text-sm font-700 text-foreground">Quiz completo disponível no Premium</p>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Desbloqueie todas as perguntas com explicações detalhadas e simulados completos.
            </p>
            <button
              onClick={() => router.push('/premium-access-payment-screen')}
              className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground text-xs font-700 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              <Sparkles size={13} />
              Desbloquear Acesso Premium
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
      {/* Progress */}
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">
            Pergunta {currentQ + 1} de {questions.length}
          </span>
          <div className="flex items-center gap-1">
            {questions.map((_, i) => (
              <div
                key={`dot-q-${i}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i < currentQ
                    ? states[questions[i].id] === 'correct' ?'w-4 bg-green-500' :'w-4 bg-red-400'
                    : i === currentQ
                    ? 'w-6 bg-primary' :'w-1.5 bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        <p className="font-600 text-foreground text-base leading-relaxed mb-6">{q.pergunta}</p>

        <div className="space-y-3">
          {q.opcoes.map((opt: { id: string; texto: string }) => {
            const answered = !!answers[q.id];
            const isSelected = answers[q.id] === opt.id;
            const isCorrect = opt.id === q.correta;
            let cls =
              'w-full text-left px-4 py-3.5 rounded-xl border text-sm font-500 transition-all duration-200 flex items-center gap-3';

            if (!answered) {
              cls += ' bg-muted/50 border-border hover:border-primary hover:bg-primary/5 cursor-pointer';
            } else if (isCorrect) {
              cls += ' bg-green-50 border-green-400 text-green-800 animate-correct';
            } else if (isSelected && !isCorrect) {
              cls += ' bg-red-50 border-red-400 text-red-800 animate-wrong';
            } else {
              cls += ' bg-muted/30 border-border text-muted-foreground';
            }

            return (
              <button
                key={opt.id}
                onClick={() => handleAnswer(q.id, opt.id, q.correta)}
                disabled={answered}
                className={cls}
              >
                <span
                  className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-700 flex-shrink-0 ${
                    answered && isCorrect
                      ? 'bg-green-500 border-green-500 text-white'
                      : answered && isSelected
                      ? 'bg-red-500 border-red-500 text-white' :'border-border text-muted-foreground'
                  }`}
                >
                  {answered && isCorrect ? (
                    <CheckCircle2 size={13} />
                  ) : answered && isSelected ? (
                    <XCircle size={13} />
                  ) : (
                    ['A', 'B', 'C', 'D'][q.opcoes.indexOf(opt)]
                  )}
                </span>
                <span className="flex-1">{opt.texto}</span>
              </button>
            );
          })}
        </div>

        {/* Explanation for wrong answer */}
        {showExplanation[q.id] && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl animate-slide-up">
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-[10px] font-700">!</span>
              </div>
              <div>
                <p className="text-sm font-600 text-amber-800 mb-1">Explicação</p>
                <p className="text-sm text-amber-700 leading-relaxed">{q.explicacao}</p>
                <p className="text-xs text-amber-600 mt-2 italic">
                  Trecho relevante: &ldquo;{q.trecho}&rdquo;
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Correct answer celebration */}
        {states[q.id] === 'correct' && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl animate-slide-up flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
            <p className="text-sm font-600 text-green-700">Resposta correcta! Muito bem.</p>
          </div>
        )}

        {/* Next button */}
        {answers[q.id] && (
          <div className="mt-5 flex justify-end animate-fade-in">
            <button
              onClick={handleNext}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-600 hover:opacity-90 transition-opacity active:scale-95"
            >
              {currentQ < questions.length - 1 ? 'Próxima Pergunta' : 'Ver Resultado'}
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
