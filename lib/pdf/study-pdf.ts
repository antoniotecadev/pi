import type { jsPDF as JsPdfType } from 'jspdf';

// Gerador de PDF partilhado (ficha de estudo e relatório de progresso).
// Cria um ficheiro .pdf verdadeiro no aparelho — funciona igual em iPhone,
// Android e computador, sem depender da impressão do navegador.

const BRAND: [number, number, number] = [27, 58, 107]; // #1B3A6B
const TEXT: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];
const LINE: [number, number, number] = [226, 232, 240];

const PAGE_MARGIN = 16; // mm
const HEADER_HEIGHT = 30;
const FOOTER_SPACE = 14;

/**
 * As fontes base do PDF (Helvetica, WinAnsi) cobrem o português (á, ç, ã, º,
 * —, •). Caracteres fora disso (setas, emojis, aspas tipográficas raras) são
 * convertidos para equivalentes seguros, para não saírem como lixo.
 */
function safe(text: string): string {
  return text
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”‟]/g, '"')
    .replace(/[→⇒]/g, '->')
    .replace(/[←]/g, '<-')
    .replace(/[≤]/g, '<=')
    .replace(/[≥]/g, '>=')
    .replace(/…/g, '...')
    .replace(/[  ]/g, ' ')
    .replace(/[^\u0000-ÿ–—•€]/g, '');
}

const stripBold = (text: string) => text.replace(/\*\*/g, '');

export interface StudyPdf {
  heading: (text: string) => void;
  subheading: (text: string) => void;
  paragraph: (text: string, options?: { muted?: boolean; size?: number }) => void;
  bullet: (text: string) => void;
  keyValues: (rows: [string, string][]) => void;
  table: (headers: string[], rows: string[][], widths: number[]) => void;
  markdown: (content: string) => void;
  spacer: (mm?: number) => void;
  save: (filename: string) => void;
  /** PDF em memória (testes). */
  toArrayBuffer: () => ArrayBuffer;
}

export async function createStudyPdf(options: { title: string; subtitle: string; footerNote: string }): Promise<StudyPdf> {
  const { jsPDF } = await import('jspdf');
  const doc: JsPdfType = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  let y = 0;

  const drawHeader = (first: boolean) => {
    if (first) {
      doc.setFillColor(...BRAND);
      doc.rect(0, 0, pageWidth, HEADER_HEIGHT, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('PREPARAÇÃO INTELIGENTE', PAGE_MARGIN, 10);
      doc.setFontSize(15);
      const titleLines = doc.splitTextToSize(safe(options.title), contentWidth) as string[];
      doc.text(titleLines.slice(0, 1), PAGE_MARGIN, 18);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(safe(options.subtitle), PAGE_MARGIN, 25);
      y = HEADER_HEIGHT + 10;
    } else {
      doc.setDrawColor(...BRAND);
      doc.setLineWidth(0.6);
      doc.line(PAGE_MARGIN, 10, pageWidth - PAGE_MARGIN, 10);
      doc.setTextColor(...MUTED);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(safe(options.title).slice(0, 90), PAGE_MARGIN, 8);
      y = 18;
    }
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - FOOTER_SPACE) {
      // O cabeçalho da nova página muda o tipo de letra: guardar e repor, para
      // o texto que continua manter o mesmo estilo.
      const font = doc.getFont();
      const size = doc.getFontSize();
      const color = doc.getTextColor();
      doc.addPage();
      drawHeader(false);
      doc.setFont(font.fontName, font.fontStyle);
      doc.setFontSize(size);
      doc.setTextColor(color);
    }
  };

  const writeLines = (lines: string[], lineHeight: number, x = PAGE_MARGIN) => {
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  drawHeader(true);

  const api: StudyPdf = {
    heading(text) {
      // Título nunca fica sozinho no fim da página.
      ensureSpace(16);
      y += 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12.5);
      doc.setTextColor(...BRAND);
      writeLines(doc.splitTextToSize(safe(stripBold(text)), contentWidth) as string[], 6);
      y += 1.5;
    },
    subheading(text) {
      ensureSpace(13);
      y += 1;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(...TEXT);
      writeLines(doc.splitTextToSize(safe(stripBold(text)), contentWidth) as string[], 5.2);
      y += 0.5;
    },
    paragraph(text, opts = {}) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(opts.size ?? 10);
      doc.setTextColor(...(opts.muted ? MUTED : TEXT));
      writeLines(doc.splitTextToSize(safe(stripBold(text)), contentWidth) as string[], (opts.size ?? 10) * 0.5);
      y += 2.2;
    },
    bullet(text) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...TEXT);
      const lines = doc.splitTextToSize(safe(stripBold(text)), contentWidth - 6) as string[];
      ensureSpace(5);
      doc.text('•', PAGE_MARGIN + 1, y);
      writeLines(lines, 5, PAGE_MARGIN + 6);
      y += 0.8;
    },
    keyValues(rows) {
      doc.setFontSize(10);
      for (const [key, value] of rows) {
        ensureSpace(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...MUTED);
        doc.text(safe(key), PAGE_MARGIN, y);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...TEXT);
        doc.text(safe(value), pageWidth - PAGE_MARGIN, y, { align: 'right' });
        y += 6;
      }
      y += 1;
    },
    table(headers, rows, widths) {
      const total = widths.reduce((a, b) => a + b, 0);
      const cols = widths.map((w) => (w / total) * contentWidth);
      const drawRow = (cells: string[], bold: boolean) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...(bold ? MUTED : TEXT));
        const wrapped = cells.map((cell, i) => doc.splitTextToSize(safe(cell), cols[i] - 2) as string[]);
        const height = Math.max(...wrapped.map((w) => w.length)) * 4.4 + 2.5;
        ensureSpace(height);
        let x = PAGE_MARGIN;
        wrapped.forEach((lines, i) => {
          doc.text(lines, x, y + 3.5);
          x += cols[i];
        });
        y += height;
        doc.setDrawColor(...LINE);
        doc.setLineWidth(0.2);
        doc.line(PAGE_MARGIN, y - 1, pageWidth - PAGE_MARGIN, y - 1);
      };
      drawRow(headers, true);
      rows.forEach((row) => drawRow(row, false));
      y += 3;
    },
    markdown(content) {
      // Mesmo formato do leitor: "**Título**" sozinho = título; "- " = lista.
      for (const block of content.trim().split('\n\n')) {
        const text = block.trim();
        if (!text) continue;
        if (text.startsWith('**') && text.endsWith('**') && !text.slice(2, -2).includes('**')) {
          api.subheading(text);
          continue;
        }
        for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
          if (line.startsWith('- ')) api.bullet(line.slice(2));
          else api.paragraph(line);
        }
      }
    },
    spacer(mm = 4) {
      y += mm;
    },
    save(filename) {
      addFooters();
      doc.save(filename);
    },
    toArrayBuffer() {
      addFooters();
      return doc.output('arraybuffer');
    },
  };

  let footersDone = false;
  function addFooters() {
      if (footersDone) return;
      footersDone = true;
      // Rodapé com numeração em todas as páginas.
      const pages = doc.getNumberOfPages();
      for (let page = 1; page <= pages; page += 1) {
        doc.setPage(page);
        doc.setDrawColor(...LINE);
        doc.setLineWidth(0.2);
        doc.line(PAGE_MARGIN, pageHeight - 11, pageWidth - PAGE_MARGIN, pageHeight - 11);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...MUTED);
        doc.text(safe(options.footerNote), PAGE_MARGIN, pageHeight - 6.5);
        doc.text(`Página ${page} de ${pages}`, pageWidth - PAGE_MARGIN, pageHeight - 6.5, { align: 'right' });
      }
  }

  return api;
}

export function pdfFilename(base: string) {
  const slug = base
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 60);
  return `${slug || 'Documento'}_${new Date().toISOString().slice(0, 10)}.pdf`;
}
