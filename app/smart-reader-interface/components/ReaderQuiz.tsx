'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Question {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  trecho: string;
}

const questions: Question[] = [
  {
    id: 'q-01',
    pergunta:
      'De acordo com o Estatuto Geral dos Funcionários, qual é o principal fundamento do direito à remuneração?',
    opcoes: [
      { id: 'q01-a', texto: 'O tempo de serviço acumulado pelo funcionário' },
      { id: 'q01-b', texto: 'A contrapartida do trabalho efectivamente prestado' },
      { id: 'q01-c', texto: 'O grau académico do funcionário' },
      { id: 'q01-d', texto: 'A decisão discricionária do superior hierárquico' },
    ],
    correta: 'q01-b',
    explicacao:
      'A remuneração constitui a contrapartida do trabalho efectivamente prestado, conforme estabelecido na secção I do capítulo sobre remuneração.',
    trecho: 'A remuneração constitui a contrapartida do trabalho efectivamente prestado...',
  },
  {
    id: 'q-02',
    pergunta:
      'O dever de sigilo profissional do funcionário público cessa quando:',
    opcoes: [
      { id: 'q02-a', texto: 'O funcionário é transferido para outro departamento' },
      { id: 'q02-b', texto: 'A informação já é do domínio público' },
      { id: 'q02-c', texto: 'O funcionário reforma-se ou deixa o cargo' },
      { id: 'q02-d', texto: 'O superior hierárquico autoriza a divulgação' },
    ],
    correta: 'q02-b',
    explicacao:
      'O sigilo profissional abrange os factos que não sejam do domínio público. Quando a informação já é pública, o dever de sigilo não se aplica.',
    trecho: '...factos e informações de que tomem conhecimento no exercício das suas funções e que não sejam do domínio público...',
  },
  {
    id: 'q-03',
    pergunta:
      'Em que situação o regime de incompatibilidades NÃO impede o funcionário público de actuar?',
    opcoes: [
      { id: 'q03-a', texto: 'Quando tem interesse directo na decisão' },
      { id: 'q03-b', texto: 'Quando um familiar até 3.º grau é beneficiado' },
      { id: 'q03-c', texto: 'Quando a lei prevê excepção expressa para o caso' },
      { id: 'q03-d', texto: 'Quando detém participação na empresa envolvida' },
    ],
    correta: 'q03-c',
    explicacao:
      'A lei estabelece incompatibilidades gerais, mas prevê excepções legalmente expressas. Nas situações abrangidas pelas excepções, o funcionário pode actuar normalmente.',
    trecho: 'O exercício de funções públicas é, em regra, incompatível... salvo as excepções legalmente previstas.',
  },
  {
    id: 'q-04',
    pergunta:
      'O dever de assiduidade e pontualidade inclui qual das seguintes obrigações?',
    opcoes: [
      { id: 'q04-a', texto: 'Trabalhar além do horário sempre que solicitado' },
      { id: 'q04-b', texto: 'Justificar as faltas nos prazos e termos legais' },
      { id: 'q04-c', texto: 'Não ausentar-se nunca durante o horário de trabalho' },
      { id: 'q04-d', texto: 'Comunicar ausências apenas ao director-geral' },
    ],
    correta: 'q04-b',
    explicacao:
      'O dever de assiduidade inclui comparecer regularmente, cumprir o horário e justificar faltas nos prazos e termos legalmente previstos.',
    trecho: 'O funcionário deve comparecer regularmente ao serviço, cumprir o horário de trabalho estabelecido e justificar as suas faltas nos prazos e termos legalmente previstos.',
  },
];

type AnswerState = 'unanswered' | 'correct' | 'wrong';

export default function ReaderQuiz() {
  const router = useRouter();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [states, setStates] = useState<Record<string, AnswerState>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);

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
            💡 Recomendamos reler as secções II e III antes de avançar para o próximo capítulo.
          </p>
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
          {q.opcoes.map((opt) => {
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