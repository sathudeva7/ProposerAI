"use client";

import { useEffect, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import { Markdown } from "tiptap-markdown";
import { EditorToolbar } from "./EditorToolbar";
import { ExportPdfButton } from "./ExportPdfButton";

interface Props {
  markdown: string;
}

/**
 * WYSIWYG proposal editor rendered as the paper sheet. Loads the agent's Markdown
 * (incl. GFM tables) into an editable Tiptap document. Must be a client component
 * with immediatelyRender:false to avoid SSR hydration mismatches in the App Router.
 */
export function ProposalEditor({ markdown }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Markdown.configure({ html: false, tightLists: true, linkify: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    editorProps: {
      attributes: { class: "proposal-doc min-h-[55vh] px-10 py-9 sm:px-14" },
    },
    content: "",
  });

  useEffect(() => {
    if (editor && markdown) editor.commands.setContent(markdown);
  }, [editor, markdown]);

  return (
    <div className="sheet animate-rise overflow-hidden">
      {/* Sticky editor bar: status, tools, export */}
      <div className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <span className="eyebrow text-muted-soft">Draft · editable</span>
          <ExportPdfButton targetRef={contentRef} />
        </div>
        <EditorToolbar editor={editor} />
      </div>

      <div ref={contentRef}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
