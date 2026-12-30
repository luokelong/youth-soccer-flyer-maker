import { jsPDF } from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import type { ExportPayload } from '../types/print';

export interface DevPdfExportResult {
  filename: string;
  pdfBytes: number;
  pageCount: number;
}

function normalizeFilename(rawFilename: string): string {
  const trimmed = rawFilename.trim();
  if (!trimmed) {
    return 'printready-sheet.pdf';
  }
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

function parseSvgElement(
  svgMarkup: string,
  widthPt: number,
  heightPt: number
): SVGSVGElement {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new Error('Failed to parse serialized SVG markup for PDF export.');
  }

  const root = doc.documentElement;
  if (!(root instanceof SVGSVGElement) && root.tagName.toLowerCase() !== 'svg') {
    throw new Error('Serialized markup did not contain a root <svg> element.');
  }

  const imported = document.importNode(root, true) as unknown as SVGSVGElement;
  imported.removeAttribute('class');
  imported.setAttribute('width', String(widthPt));
  imported.setAttribute('height', String(heightPt));
  if (!imported.getAttribute('viewBox')) {
    imported.setAttribute('viewBox', `0 0 ${widthPt} ${heightPt}`);
  }
  imported.style.width = `${widthPt}px`;
  imported.style.height = `${heightPt}px`;
  imported.style.display = 'block';
  return imported;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10000);
}

/**
 * Dev-only vector PDF compiler using jsPDF + svg2pdf.js (matching the host shell engine).
 * Only dynamically imported inside `if (import.meta.env.DEV)` blocks so production
 * single-file builds completely tree-shake this module and bundle 0 bytes of PDF libraries.
 */
export async function exportDevVectorPdf(
  payload: ExportPayload
): Promise<DevPdfExportResult> {
  const { svgs, widthPt, heightPt } = payload;
  if (svgs.length === 0) {
    throw new Error('No SVG pages provided for PDF export.');
  }

  const filename = normalizeFilename(payload.filename);
  const orientation = widthPt > heightPt ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: [widthPt, heightPt],
    compress: true,
  });

  const sandbox = document.createElement('div');
  sandbox.setAttribute('aria-hidden', 'true');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-99999px';
  sandbox.style.top = '0';
  sandbox.style.width = `${widthPt}px`;
  sandbox.style.height = `${heightPt}px`;
  sandbox.style.opacity = '0';
  sandbox.style.pointerEvents = 'none';
  sandbox.style.overflow = 'hidden';
  document.body.appendChild(sandbox);

  try {
    for (let i = 0; i < svgs.length; i += 1) {
      if (i > 0) {
        pdf.addPage([widthPt, heightPt], orientation);
      }

      const svgNode = parseSvgElement(svgs[i], widthPt, heightPt);
      sandbox.replaceChildren(svgNode);

      await svg2pdf(svgNode, pdf, {
        x: 0,
        y: 0,
        width: widthPt,
        height: heightPt,
      });
    }
  } finally {
    sandbox.remove();
  }

  const pdfBlob = pdf.output('blob');
  triggerBlobDownload(pdfBlob, filename);

  return {
    filename,
    pdfBytes: pdfBlob.size,
    pageCount: svgs.length,
  };
}
