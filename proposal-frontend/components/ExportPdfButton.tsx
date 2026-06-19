"use client";

import { useState, type RefObject } from "react";

interface Props {
  targetRef: RefObject<HTMLDivElement | null>;
}

/**
 * Print stylesheet for the exported document. The browser's print engine handles
 * pagination natively (no mid-line cuts), and break-inside:avoid keeps headings,
 * list items, and table rows from splitting across pages.
 */
const PRINT_CSS = `
  @page { size: A4; margin: 18mm 16mm; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body {
    color: #1e293b;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 12px;
    line-height: 1.6;
  }
  .proposal-doc h1 { font-size: 22px; font-weight: 700; margin: 0 0 10px; color: #0f172a; }
  .proposal-doc h2 {
    font-size: 16px; font-weight: 600; margin: 20px 0 8px;
    padding-bottom: 4px; border-bottom: 1px solid #e2e8f0;
  }
  .proposal-doc h3 { font-size: 13px; font-weight: 600; margin: 14px 0 6px; }
  .proposal-doc p { margin: 6px 0; }
  .proposal-doc ul { margin: 6px 0 6px 18px; list-style: disc; }
  .proposal-doc ol { margin: 6px 0 6px 18px; list-style: decimal; }
  .proposal-doc strong { font-weight: 600; }
  .proposal-doc table {
    width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 11px;
  }
  .proposal-doc th, .proposal-doc td {
    border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top;
  }
  .proposal-doc th { background: #f1f5f9; font-weight: 600; }

  /* The key fix: never split these across a page boundary */
  .proposal-doc h1, .proposal-doc h2, .proposal-doc h3,
  .proposal-doc li, .proposal-doc tr, .proposal-doc p { break-inside: avoid; }
  .proposal-doc h1, .proposal-doc h2, .proposal-doc h3 { break-after: avoid; }
  .proposal-doc table, .proposal-doc thead { break-inside: auto; }
`;

export function ExportPdfButton({ targetRef }: Props) {
  const [busy, setBusy] = useState(false);

  const handleExport = () => {
    const node = targetRef.current;
    if (!node) return;
    setBusy(true);

    // Render the document into a hidden iframe so only the proposal is printed.
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      setBusy(false);
      return;
    }

    doc.open();
    doc.write(
      `<!doctype html><html><head><meta charset="utf-8"><title>proposal</title>` +
        `<style>${PRINT_CSS}</style></head>` +
        `<body><div class="proposal-doc">${node.innerHTML}</div></body></html>`
    );
    doc.close();

    const cw = iframe.contentWindow!;
    const cleanup = () => {
      if (iframe.parentNode) document.body.removeChild(iframe);
      setBusy(false);
    };

    // Give the iframe a tick to lay out, then open the print dialog.
    const run = () => {
      cw.focus();
      cw.onafterprint = cleanup;
      cw.print();
      // Fallback cleanup in case onafterprint doesn't fire (some browsers).
      setTimeout(cleanup, 60000);
    };

    if (doc.readyState === "complete") {
      setTimeout(run, 200);
    } else {
      iframe.onload = () => setTimeout(run, 200);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={busy}
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-semibold text-rail transition-colors hover:bg-accent-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
        <path d="M5 21h14" />
      </svg>
      {busy ? "Preparing…" : "Export PDF"}
    </button>
  );
}
