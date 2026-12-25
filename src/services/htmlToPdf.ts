import { exportElementsToPdf } from './exportService';

/** Safely sanitizes a German document title into a clean .pdf filename */
export function makePdfFilename(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  return `${cleaned || 'dokument'}.pdf`;
}

/**
 * Prefixes CSS selectors with a unique scope class so injected print stylesheets
 * never affect the live app UI during off-screen PDF rendering.
 */
function scopeCss(rawCss: string, scopeClass: string): string {
  // Strip @page blocks (not valid in screen DOM)
  const withoutPage = rawCss.replace(/@page\s*\{[^}]*\}/gi, '');

  // Scope standard top-level rule selectors
  return withoutPage.replace(/(^|\})([^@{}]+)\{/g, (_match, prefix, selectorList) => {
    const trimmed = String(selectorList).trim();
    if (!trimmed) return `${prefix}{`;
    const scoped = trimmed
      .split(',')
      .map((sel) => {
        const s = sel.trim();
        if (!s) return '';
        if (s === 'html' || s === 'body' || s === 'html, body') {
          return `.${scopeClass}`;
        }
        if (s.startsWith('*')) {
          return `.${scopeClass} ${s}`;
        }
        return `.${scopeClass} ${s}`;
      })
      .filter(Boolean)
      .join(', ');
    return `${prefix} ${scoped} {`;
  });
}

function waitForImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  if (imgs.length === 0) return Promise.resolve();
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          window.setTimeout(done, 1500);
        })
    )
  ).then(() => undefined);
}

export interface HtmlToPdfOptions {
  title: string;
  bodyHtml: string;
  extraCss?: string;
  landscape?: boolean;
  grayscale?: boolean;
  /** CSS selector used to split multi-page HTML into separate PDF pages */
  pageSelector?: string;
  /** Optional inner page padding in mm when rendering single unpaginated HTML (e.g. Druckerei) */
  marginMm?: number;
}

/**
 * Renders standalone print HTML off-screen in the current document realm and
 * downloads it as a crisp multi-page DIN-A4 PDF via `jsPDF` + `html-to-image`.
 */
export async function downloadHtmlAsPdf(options: HtmlToPdfOptions): Promise<void> {
  const scopeClass = `pdf-exp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const widthMm = options.landscape ? 297 : 210;

  // Extract inline <style> tags embedded inside bodyHtml (common in Druckerei templates)
  const extractedStyles: string[] = [];
  const cleanedBody = options.bodyHtml.replace(
    /<style[^>]*>([\s\S]*?)<\/style>/gi,
    (_m, cssContent) => {
      extractedStyles.push(String(cssContent || ''));
      return '';
    }
  );

  const combinedCss = [options.extraCss || '', ...extractedStyles].join('\n');
  const scopedCss = scopeCss(combinedCss, scopeClass);

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-pdf-scope', scopeClass);
  styleEl.textContent = `
    .${scopeClass} {
      width: ${widthMm}mm;
      background: #ffffff;
      color: #0f172a;
      font-family: "Inter", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    .${scopeClass} *, .${scopeClass} *::before, .${scopeClass} *::after {
      box-sizing: border-box;
    }
    ${scopedCss}
  `;

  const host = document.createElement('div');
  host.className = scopeClass;
  host.style.position = 'fixed';
  host.style.left = '-12000px';
  host.style.top = '0';
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';
  host.style.background = '#ffffff';
  host.innerHTML = cleanedBody;

  document.head.appendChild(styleEl);
  document.body.appendChild(host);

  try {
    await waitForImages(host);
    // Allow browser layout & web fonts to settle
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );

    const selector = options.pageSelector || '.a4-page';
    const matched = Array.from(host.querySelectorAll<HTMLElement>(selector));
    const pageElements = matched.length > 0 ? matched : [host];

    // If a template uses .bm-sheet (bookmarks), avoid double padding
    const isSelfSizedPage =
      matched.length > 0 ||
      host.querySelector('.bm-sheet') !== null;

    await exportElementsToPdf(
      pageElements,
      makePdfFilename(options.title),
      options.landscape ? 'landscape' : 'portrait',
      'a4',
      {
        marginMm: options.marginMm ?? (isSelfSizedPage ? 0 : 0),
        grayscale: options.grayscale,
      }
    );
  } finally {
    if (host.parentNode) host.parentNode.removeChild(host);
    if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
  }
}
