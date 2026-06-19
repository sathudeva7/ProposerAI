"use client";

import type { Editor } from "@tiptap/react";
import { cn } from "@/lib/utils";

function TBtn({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-xs text-muted transition-colors hover:bg-workspace hover:text-ink",
        active && "bg-ink text-white hover:bg-ink hover:text-white"
      )}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-4 w-px bg-line" />;
}

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const chain = () => editor.chain().focus();

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-1.5 sm:px-6">
      <TBtn title="Bold" active={editor.isActive("bold")} onClick={() => chain().toggleBold().run()}>
        <strong>B</strong>
      </TBtn>
      <TBtn title="Italic" active={editor.isActive("italic")} onClick={() => chain().toggleItalic().run()}>
        <em>I</em>
      </TBtn>
      <Sep />
      <TBtn title="Heading 1" active={editor.isActive("heading", { level: 1 })} onClick={() => chain().toggleHeading({ level: 1 }).run()}>
        H1
      </TBtn>
      <TBtn title="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        H2
      </TBtn>
      <TBtn title="Heading 3" active={editor.isActive("heading", { level: 3 })} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        H3
      </TBtn>
      <Sep />
      <TBtn title="Bullet list" active={editor.isActive("bulletList")} onClick={() => chain().toggleBulletList().run()}>
        •
      </TBtn>
      <TBtn title="Numbered list" active={editor.isActive("orderedList")} onClick={() => chain().toggleOrderedList().run()}>
        1.
      </TBtn>
      <Sep />
      <TBtn title="Insert table" onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        Table
      </TBtn>
      <TBtn title="Add row" onClick={() => chain().addRowAfter().run()}>
        +Row
      </TBtn>
      <TBtn title="Add column" onClick={() => chain().addColumnAfter().run()}>
        +Col
      </TBtn>
      <TBtn title="Delete table" onClick={() => chain().deleteTable().run()}>
        ✕
      </TBtn>
      <Sep />
      <TBtn title="Undo" onClick={() => chain().undo().run()}>
        ↶
      </TBtn>
      <TBtn title="Redo" onClick={() => chain().redo().run()}>
        ↷
      </TBtn>
    </div>
  );
}
