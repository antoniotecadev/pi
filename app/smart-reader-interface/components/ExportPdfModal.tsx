'use client';

import React, { useState } from 'react';
import { Check, Copy, FileDown, Loader2, Printer, X } from 'lucide-react';
import { createStudyPdf, pdfFilename } from '@/lib/pdf/study-pdf';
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
  /** Texto do capítulo aberto (o mesmo que o candidato está a ler). */
  chapterContentText: string;
  notes: StudyNoteItem[];
}

const isHeading = (p: string) => p.startsWith('**') && p.endsWith('**') && !p.slice(2, -2).includes('**');
const stripBold = (text: string) => text.replace(/\*\*/g, '');

/**
 * Ficha de estudo para imprimir/guardar em PDF: o texto do capítulo aberto
 * (exactamente o que o plano do candidato permite ler) e as suas notas.
 */
export default function ExportPdfModal({
  isOpen,
  onClose,
  chapterTitle,
  chapterSubtitle = 'Material de estudo',
  chapterContentText,
  notes,
}: ExportPdfModalProps) {
  const [includeContent, setIncludeContent] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  if (!isOpen) return null;

  const dateFormatted = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' });
  const paragraphs = chapterContentText.trim().split('\n\n').filter(Boolean);
  const chapterNotes = notes.filter((n) => !n.capituloTitulo || n.capituloTitulo === chapterTitle);
  const notesToPrint = chapterNotes.length > 0 ? chapterNotes : notes;

  const plainText = () => {
    let out = `${chapterTitle}\n${chapterSubtitle} · ${dateFormatted}\n\n`;
    if (includeContent) out += `${stripBold(chapterContentText.trim())}\n\n`;
    if (includeNotes && notesToPrint.length > 0) {
      out += `AS MINHAS NOTAS\n`;
      notesToPrint.forEach((n) => {
        out += `- [${n.data}] ${n.texto}\n`;
      });
      out += '\n';
    }
    out += `Preparação Inteligente — ficha de estudo pessoal.\n`;
    return out;
  };

  // PDF verdadeiro gerado no aparelho (funciona em iPhone, Android e computador).
  const handleDownloadPdf = async () => {
    setGenerating(true);
    try {
      const pdf = await createStudyPdf({
        title: chapterTitle,
        subtitle: `${chapterSubtitle} · ${dateFormatted}`,
        footerNote: 'Preparação Inteligente · Ficha pessoal de estudo — não é um documento oficial',
      });
      if (includeContent) pdf.markdown(chapterContentText);
      if (includeNotes && notesToPrint.length > 0) {
        pdf.heading('As minhas notas');
        notesToPrint.forEach((note) => {
          pdf.paragraph(note.data, { muted: true, size: 8.5 });
          pdf.paragraph(note.texto);
        });
      }
      pdf.save(pdfFilename(`Ficha ${chapterTitle}`));
      toast.success('PDF criado', { description: 'O ficheiro foi guardado no teu aparelho.' });
    } catch (err) {
      console.error('[pdf]', err);
      toast.error('Não foi possível criar o PDF.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(plainText()).then(() => {
      setCopied(true);
      toast.success('Texto copiado.');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([plainText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Ficha_${chapterTitle.replace(/[^a-zA-Z0-9]+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        className="w-full sm:max-w-3xl bg-card border border-border rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3">
          <div>
            <h2 id="export-title" className="text-base font-800 text-foreground flex items-center gap-2">
              <Printer size={18} className="text-primary" /> Exportar ficha de estudo
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">O texto do capítulo que estás a ler e as tuas notas, num PDF guardado no teu aparelho.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-border flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includeContent} onChange={(e) => setIncludeContent(e.target.checked)} className="h-4 w-4 accent-primary" />
            Texto do capítulo
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} className="h-4 w-4 accent-primary" />
            As minhas notas ({notesToPrint.length})
          </label>
        </div>

        {/* Pré-visualização do conteúdo do PDF */}
        <div className="flex-1 overflow-y-auto bg-muted/30 p-3 sm:p-5">
          <div className="mx-auto max-w-2xl bg-white text-slate-900 rounded-lg shadow-sm p-6 sm:p-8 text-[13px] leading-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Preparação Inteligente · Ficha de estudo pessoal</p>
            <h1 className="mt-2 text-xl font-bold leading-tight">{chapterTitle}</h1>
            <p className="text-xs text-slate-500">{chapterSubtitle} · {dateFormatted}</p>

            {includeContent && (
              <div className="mt-5 space-y-3">
                {paragraphs.map((p, i) => {
                  const text = p.trim();
                  if (isHeading(text)) return <h2 key={i} className="pt-2 text-sm font-bold">{stripBold(text)}</h2>;
                  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
                  if (lines.some((l) => l.startsWith('- '))) {
                    return (
                      <div key={i}>
                        {lines.filter((l) => !l.startsWith('- ')).map((l, j) => <p key={j}>{stripBold(l)}</p>)}
                        <ul className="list-disc pl-5">
                          {lines.filter((l) => l.startsWith('- ')).map((l, j) => <li key={j}>{stripBold(l.slice(2))}</li>)}
                        </ul>
                      </div>
                    );
                  }
                  return <p key={i}>{stripBold(text)}</p>;
                })}
              </div>
            )}

            {includeNotes && notesToPrint.length > 0 && (
              <div className="mt-6 border-t border-slate-200 pt-4">
                <h2 className="text-sm font-bold">As minhas notas</h2>
                <ul className="mt-2 space-y-2">
                  {notesToPrint.map((n) => (
                    <li key={n.id}>
                      <span className="text-[11px] text-slate-500">{n.data}</span>
                      <p>{n.texto}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-8 border-t border-slate-200 pt-3 text-[10px] text-slate-500">
              Ficha pessoal de estudo gerada na plataforma Preparação Inteligente. Não é um documento oficial.
            </p>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-border flex flex-wrap gap-2 justify-end pb-safe">
          <button type="button" onClick={handleCopy} className="min-h-11 px-4 rounded-lg border border-border text-sm font-700 flex items-center gap-2">
            {copied ? <Check size={15} /> : <Copy size={15} />} Copiar
          </button>
          <button type="button" onClick={handleDownloadTxt} className="min-h-11 px-4 rounded-lg border border-border text-sm font-700 flex items-center gap-2">
            <Printer size={15} /> Texto (.txt)
          </button>
          <button
            id="print-pdf-confirm-btn"
            type="button"
            onClick={handleDownloadPdf}
            disabled={generating || (!includeContent && !(includeNotes && notesToPrint.length > 0))}
            className="min-h-11 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center gap-2 disabled:opacity-50"
          >
            {generating ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
            {generating ? 'A criar…' : 'Descarregar PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
