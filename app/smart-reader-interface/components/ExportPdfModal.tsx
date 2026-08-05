'use client';

import React, { useState } from 'react';
import {
  Printer,
  FileDown,
  X,
  FileText,
  Copy,
  Check,
  BookOpen,
  Award,
  ShieldCheck,
  Eye,
  Settings2
} from 'lucide-react';
import { toast } from 'sonner';

export interface StudyNoteItem {
  id: string;
  capituloTitulo: string;
  texto: string;
  data: string;
}

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapterTitle: string;
  chapterSubtitle?: string;
  chapterContentText: string;
  notes: StudyNoteItem[];
  candidateName?: string;
  candidateBI?: string;
}

export default function ExportPdfModal({
  isOpen,
  onClose,
  chapterTitle,
  chapterSubtitle = 'Estatuto Geral dos Funcionários e Agentes do Estado (Lei nº 26/22)',
  chapterContentText,
  notes,
  candidateName = 'António Teca',
  candidateBI = '000123456LA040'
}: ExportPdfModalProps) {
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeArticles, setIncludeArticles] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeWatermark, setIncludeWatermark] = useState(true);
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  const dateFormatted = new Date().toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // Key summarized articles derived from legislation
  const keySummarizedArticles = [
    {
      artigo: 'Artigo 14º — Direito à Remuneração & Progressão',
      resumo: 'Garante contrapartida financeira compatível com a categoria e escalão. Estabelece a obrigatoriedade do pagamento pontual até ao último dia do mês e o direito à promoção por mérito.',
      importancia: 'Alta (Muito Cobrado no MININT & AGT)'
    },
    {
      artigo: 'Artigo 18º — Formação Contínua & Aperfeiçoamento',
      resumo: 'O Estado obriga-se a prestar formação profissional contínua ao funcionário para actualização de competências e adaptação às novas tecnologias de gestão pública.',
      importancia: 'Média (Frequente no MED & MINSA)'
    },
    {
      artigo: 'Artigo 22º — Dever de Lealdade e Constituição',
      resumo: 'Impuõe a actuação com inteira fidelidade ao Estado, à Constituição e às leis vigentes, primando pelo interesse público sobre interesses particulares.',
      importancia: 'Alta (Questão Clássica de Exame)'
    },
    {
      artigo: 'Artigo 25º — Dever de Sigilo Profissional',
      resumo: 'Proíbe a divulgação de factos ou documentos não públicos conhecidos no exercício das funções. Este dever subsiste mesmo após a exoneração ou reforma.',
      importancia: 'Alta (Muito Cobrado no MININT & PNA)'
    },
    {
      artigo: 'Artigo 31º — Incompatibilidades & Conflito de Interesses',
      resumo: 'Impede o exercício simultâneo de outras atividades remuneradas e a intervenção em processos que envolvam parentes até ao 3º grau.',
      importancia: 'Essencial (Legislação Geral AGT / INSS)'
    }
  ];

  const handlePrintPdf = () => {
    toast.success('A abrir o gestor de impressão / PDF...', {
      description: 'Na janela de impressão, selecione "Guardar como PDF" para gerar o ficheiro no seu dispositivo.'
    });

    setTimeout(() => {
      window.print();
    }, 400);
  };

  const generateFullFormattedText = () => {
    let output = `========================================================================\n`;
    output += `REPRÚBLICA DE ANGOLA — PREPARAÇÃO INTELIGENTE PARA CONCURSOS PÚBLICOS\n`;
    output += `MATERIAL DE ESTUDO & LEGISLAÇÃO RESUMIDA\n`;
    output += `========================================================================\n\n`;
    output += `DOCUMENTO: ${chapterSubtitle}\n`;
    output += `CAPÍTULO: ${chapterTitle}\n`;
    output += `CANDIDATO: ${candidateName} | BI: ${candidateBI}\n`;
    output += `DATA DE EMISSÃO: ${dateFormatted}\n\n`;

    if (includeSummary) {
      output += `------------------------------------------------------------------------\n`;
      output += `1. RESUMO EXECUTIVO & CONCEITOS CHAVE\n`;
      output += `------------------------------------------------------------------------\n`;
      output += `${chapterContentText.trim()}\n\n`;
    }

    if (includeArticles) {
      output += `------------------------------------------------------------------------\n`;
      output += `2. PRINCIPAIS ARTIGOS DESTACADOS DA LEGISLAÇÃO\n`;
      output += `------------------------------------------------------------------------\n`;
      keySummarizedArticles.forEach((art, idx) => {
        output += `${idx + 1}. ${art.artigo}\n`;
        output += `   Resumo: ${art.resumo}\n`;
        output += `   Relevância: ${art.importancia}\n\n`;
      });
    }

    if (includeNotes && notes.length > 0) {
      output += `------------------------------------------------------------------------\n`;
      output += `3. ANOTAÇÕES E REFLEXÕES PESSOAIS DO ESTUDANTE (${notes.length})\n`;
      output += `------------------------------------------------------------------------\n`;
      notes.forEach((n, idx) => {
        output += `Note #${idx + 1} [${n.data}] — ${n.capituloTitulo}\n`;
        output += `Reflexão: ${n.texto}\n\n`;
      });
    }

    output += `========================================================================\n`;
    output += `Documento gerado automaticamente pela plataforma Preparação Inteligente Angola.\n`;
    output += `Site: https://preparacaointeligente.ao | Suporte ao Candidato\n`;
    output += `========================================================================\n`;

    return output;
  };

  const handleCopyText = () => {
    const text = generateFullFormattedText();
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    toast.success('Resumo e Notas Copiados!', {
      description: 'O texto formatado foi copiado para a área de transferência.'
    });
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleDownloadTxt = () => {
    const text = generateFullFormattedText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Resumo_Legislacao_${chapterTitle.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('Ficheiro Descarregado!', {
      description: 'O resumo em formato de texto simples foi guardado no dispositivo.'
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-card border border-border rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] animate-scale-up">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-primary/15 text-primary flex items-center justify-center text-xl font-800">
              <Printer size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-800 text-foreground text-base sm:text-lg">Exportar Resumo & Notas em PDF</h3>
                <span className="bg-primary/10 text-primary text-[10px] font-800 px-2 py-0.5 rounded-full border border-primary/20">
                  Pronto para Impressão
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Gere uma ficha de estudo formatada com artigos da lei e as tuas reflexões para estudo offline.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body: Controls + Document Preview */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Customization Options Bar */}
          <div className="bg-muted/30 border border-border rounded-[8px] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-700 text-foreground">
              <Settings2 size={14} className="text-primary" />
              <span>Personalizar Conteúdos do Ficheiro PDF:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="flex items-center gap-2 text-xs text-foreground font-600 bg-card border border-border p-2.5 rounded-xl cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={includeSummary}
                  onChange={(e) => setIncludeSummary(e.target.checked)}
                  className="rounded text-primary focus:ring-primary h-4 w-4"
                />
                <span>Resumo da Matéria</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-foreground font-600 bg-card border border-border p-2.5 rounded-xl cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={includeArticles}
                  onChange={(e) => setIncludeArticles(e.target.checked)}
                  className="rounded text-primary focus:ring-primary h-4 w-4"
                />
                <span>Artigos de Lei Destaque</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-foreground font-600 bg-card border border-border p-2.5 rounded-xl cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={includeNotes}
                  onChange={(e) => setIncludeNotes(e.target.checked)}
                  className="rounded text-primary focus:ring-primary h-4 w-4"
                />
                <span>Notas Pessoais ({notes.length})</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-foreground font-600 bg-card border border-border p-2.5 rounded-xl cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={includeWatermark}
                  onChange={(e) => setIncludeWatermark(e.target.checked)}
                  className="rounded text-primary focus:ring-primary h-4 w-4"
                />
                <span>Marca d&apos;Água Oficial</span>
              </label>
            </div>
          </div>

          {/* Document Preview Box (Which will also be printed via @media print) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-700">
              <span className="flex items-center gap-1.5">
                <Eye size={13} className="text-primary" /> Visualização Prévia do Documento Impresso
              </span>
              <span>Formato A4 Margem Padrão</span>
            </div>

            <div
              id="printable-study-document"
              className="bg-white text-slate-900 border border-slate-300 rounded-[8px] p-6 sm:p-10 shadow-inner font-sans space-y-6 relative overflow-hidden"
            >
              {/* Optional Watermark Overlay */}
              {includeWatermark && (
                <div
                  className="absolute inset-0 pointer-events-none select-none flex items-center justify-center opacity-[0.04] rotate-[-25deg]"
                  aria-hidden="true"
                >
                  <p className="text-4xl sm:text-5xl font-900 tracking-widest text-slate-900 text-center uppercase">
                    CANDIDATO: {candidateName}<br />BI: {candidateBI}<br />PREPARAÇÃO INTELIGENTE
                  </p>
                </div>
              )}

              {/* Header */}
              <div className="border-b border-slate-300 pb-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-800 text-sky-700 tracking-wider uppercase">
                    <ShieldCheck size={16} /> REPÚBLICA DE ANGOLA — PREPARAÇÃO INTELIGENTE
                  </div>
                  <h2 className="text-xl sm:text-2xl font-900 text-slate-900 leading-tight">
                    Ficha de Estudo: {chapterTitle}
                  </h2>
                  <p className="text-xs text-slate-600 font-500">
                    {chapterSubtitle}
                  </p>
                </div>

                <div className="text-right text-[11px] text-slate-500 font-mono shrink-0">
                  <p className="font-700 text-slate-800">Emissão: {dateFormatted}</p>
                  <p>Candidato: {candidateName}</p>
                  <p>BI: {candidateBI}</p>
                </div>
              </div>

              {/* 1. Summary Section */}
              {includeSummary && (
                <div className="space-y-2">
                  <h3 className="text-xs font-800 text-sky-800 uppercase tracking-wide border-b border-sky-100 pb-1 flex items-center gap-1.5">
                    <BookOpen size={14} /> 1. Resumo da Legislação e Conceitos-Chave
                  </h3>
                  <div className="text-xs leading-relaxed text-slate-700 space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="whitespace-pre-line font-400">
                      O regime jurídico da Função Pública angolana impõe um equilíbrio estrito entre prerrogativas do trabalhador e deveres ético-profissionais perante o Estado.
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-slate-700 font-500">
                      <li><strong>Remuneração:</strong> Direito irrenunciável pago até ao último dia útil do mês.</li>
                      <li><strong>Lealdade & Sigilo:</strong> Dever contínuo que vigora mesmo após a cessação de funções.</li>
                      <li><strong>Capacitação:</strong> Formação contínua obrigatória assegurada pelos órgãos do Estado.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* 2. Key Articles */}
              {includeArticles && (
                <div className="space-y-2">
                  <h3 className="text-xs font-800 text-sky-800 uppercase tracking-wide border-b border-sky-100 pb-1 flex items-center gap-1.5">
                    <Award size={14} /> 2. Principais Artigos Destacados da Lei
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5">
                    {keySummarizedArticles.map((art, i) => (
                      <div key={`art-${i}`} className="border border-slate-200 rounded-xl p-3 bg-white space-y-1">
                        <div className="flex items-center justify-between text-xs font-800 text-slate-900">
                          <span>{art.artigo}</span>
                          <span className="text-[10px] font-700 bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                            {art.importancia}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {art.resumo}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Notes */}
              {includeNotes && (
                <div className="space-y-2">
                  <h3 className="text-xs font-800 text-sky-800 uppercase tracking-wide border-b border-sky-100 pb-1 flex items-center gap-1.5">
                    <FileText size={14} /> 3. Reflexões e Anotações Pessoais do Estudante ({notes.length})
                  </h3>
                  {notes.length === 0 ? (
                    <p className="text-xs italic text-slate-500 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      Nenhuma anotação gravada para este capítulo.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {notes.map((n, idx) => (
                        <div key={n.id} className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-xs space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-amber-800 font-700">
                            <span>Nota #{idx + 1} — {n.capituloTitulo}</span>
                            <span>{n.data}</span>
                          </div>
                          <p className="text-slate-800 font-500 whitespace-pre-line">
                            &quot;{n.texto}&quot;
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Footer Stamp */}
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>Preparação Inteligente Angola — Estudo Eficiente para Concursos Públicos</span>
                <span>Página 1 de 1 · Código de Verificação: #AO-2026-PDF</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-border bg-muted/40 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="flex items-center gap-1.5 bg-card hover:bg-muted text-foreground border border-border px-3.5 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer active:scale-95"
            >
              {copiedText ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              <span>{copiedText ? 'Copiado!' : 'Copiar Texto'}</span>
            </button>

            <button
              onClick={handleDownloadTxt}
              className="flex items-center gap-1.5 bg-card hover:bg-muted text-foreground border border-border px-3.5 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer active:scale-95"
            >
              <FileDown size={14} />
              <span>Baixar (.txt)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-700 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancelar
            </button>

            <button
              id="print-pdf-confirm-btn"
              onClick={handlePrintPdf}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl text-xs font-800 transition-all cursor-pointer shadow-md active:scale-95"
            >
              <Printer size={15} />
              <span>Imprimir / Guardar em PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
