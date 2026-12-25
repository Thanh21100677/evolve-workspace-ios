import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  CheckSquare,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Quote,
  Table2,
  Underline as UnderlineIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
  content: string | null | undefined;
  editable: boolean;
  placeholder?: string;
  onChange?: (jsonString: string) => void;
  minHeight?: string;
}

function parseInitialContent(raw: string | null | undefined) {
  if (!raw || !raw.trim()) {
    return { type: 'doc', content: [{ type: 'paragraph' }] };
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.type === 'doc') return parsed;
  } catch {
    // Plain text fallback
  }
  return {
    type: 'doc',
    content: raw.split('\n').map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  };
}

export function NotionBlockEditor({
  content,
  editable,
  placeholder = 'Nhập nội dung hoặc bấm "+ Khối" / gõ "/" để chèn tiêu đề, checklist, bảng biểu...',
  onChange,
  minHeight = '180px',
}: Props) {
  const [slashOpen, setSlashOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
    ],
    content: parseInitialContent(content),
    editable,
    onUpdate: ({ editor: ed }) => {
      onChange?.(JSON.stringify(ed.getJSON()));
      // Detect trailing '/' for Notion-style slash command popup
      const { from } = ed.state.selection;
      const before = ed.state.doc.textBetween(Math.max(0, from - 2), from, '\n');
      if (before === '/' || before === ' /' || before === '\n/') {
        setSlashOpen(true);
      } else if (slashOpen) {
        setSlashOpen(false);
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  // Sync external document switch (when user switches doc page)
  useEffect(() => {
    if (!editor) return;
    const currentStr = JSON.stringify(editor.getJSON());
    const nextParsed = parseInitialContent(content);
    const nextStr = JSON.stringify(nextParsed);
    if (currentStr !== nextStr) {
      editor.commands.setContent(nextParsed, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  if (!editor) return null;

  const removeTrailingSlash = () => {
    const { from } = editor.state.selection;
    const prevChar = editor.state.doc.textBetween(Math.max(0, from - 1), from);
    if (prevChar === '/') {
      editor.chain().focus().deleteRange({ from: from - 1, to: from }).run();
    }
  };

  const slashBlocks = [
    {
      label: 'Tiêu đề lớn (H1)',
      desc: 'Phân chia chương chính',
      icon: Heading1,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleHeading({ level: 1 }).run();
      },
    },
    {
      label: 'Tiêu đề mục (H2)',
      desc: 'Tiêu đề phần phụ',
      icon: Heading2,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleHeading({ level: 2 }).run();
      },
    },
    {
      label: 'Checklist công việc',
      desc: 'Danh sách có ô tick hoàn thành',
      icon: CheckSquare,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleTaskList().run();
      },
    },
    {
      label: 'Danh sách gạch đầu dòng',
      desc: 'Liệt kê các ý chính',
      icon: List,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleBulletList().run();
      },
    },
    {
      label: 'Khối ghi chú (Callout)',
      desc: 'Nhấn mạnh trích dẫn hoặc lưu ý',
      icon: Quote,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleBlockquote().run();
      },
    },
    {
      label: 'Khối mã nguồn (Code)',
      desc: 'Hiển thị lệnh hoặc đoạn code',
      icon: Code,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().toggleCodeBlock().run();
      },
    },
    {
      label: 'Bảng dữ liệu (Table 3×3)',
      desc: 'Chèn bảng so sánh, phân công',
      icon: Table2,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
      },
    },
    {
      label: 'Đường kẻ phân cách',
      desc: 'Tách đoạn rõ ràng',
      icon: Minus,
      run: () => {
        removeTrailingSlash();
        editor.chain().focus().setHorizontalRule().run();
      },
    },
  ];

  const ToolBtn = ({
    active,
    onClick,
    title,
    children,
  }: {
    active?: boolean;
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`rounded-lg p-1.5 transition ${
        active ? 'bg-[#E8B07C]/20 text-[#E8B07C]' : 'text-slate-400 hover:bg-white/8 hover:text-white'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="evolve-editor relative rounded-2xl border border-white/10 bg-[#101625]">
      {editable && (
        <div className="flex flex-wrap items-center gap-0.5 border-b border-white/8 bg-[#141b2b]/90 px-2.5 py-1.5 rounded-t-2xl">
          <button
            type="button"
            onClick={() => setSlashOpen((v) => !v)}
            className="mr-1 inline-flex items-center gap-1 rounded-lg bg-[#E8B07C]/15 px-2.5 py-1 text-xs font-semibold text-[#E8B07C] hover:bg-[#E8B07C]/25"
          >
            <Plus className="h-3.5 w-3.5" /> Khối
          </button>

          <ToolBtn
            active={editor.isActive('heading', { level: 1 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            title="Heading 1"
          >
            <Heading1 className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Heading 3"
          >
            <Heading3 className="h-4 w-4" />
          </ToolBtn>

          <div className="mx-1 h-4 w-px bg-white/10" />

          <ToolBtn
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="In đậm"
          >
            <Bold className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="In nghiêng"
          >
            <Italic className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Gạch chân"
          >
            <UnderlineIcon className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('highlight')}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            title="Đánh dấu nổi bật"
          >
            <Highlighter className="h-4 w-4" />
          </ToolBtn>

          <div className="mx-1 h-4 w-px bg-white/10" />

          <ToolBtn
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Danh sách gạch đầu dòng"
          >
            <List className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Danh sách đánh số"
          >
            <ListOrdered className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('taskList')}
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            title="Checklist"
          >
            <CheckSquare className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Ghi chú Callout"
          >
            <Quote className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            title="Code Block"
          >
            <Code className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive('table')}
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            title="Chèn bảng 3x3"
          >
            <Table2 className="h-4 w-4" />
          </ToolBtn>
        </div>
      )}

      {/* Notion-style Slash Block Picker */}
      {slashOpen && editable && (
        <div className="absolute left-3 top-12 z-30 w-72 rounded-2xl border border-white/15 bg-[#161e30] p-1.5 shadow-2xl">
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Chèn khối nội dung (Notion Blocks)
          </div>
          <div className="max-h-72 overflow-y-auto space-y-0.5">
            {slashBlocks.map((b) => {
              const Icon = b.icon;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => {
                    b.run();
                    setSlashOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/8"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#E8B07C]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white">{b.label}</div>
                    <div className="truncate text-[11px] text-slate-400">{b.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-4 py-3.5" style={{ minHeight }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
