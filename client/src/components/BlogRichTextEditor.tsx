import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Images,
  Table2,
  Rows3,
  Columns3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import api from "@/lib/axios";
import { useRef, useState } from "react";
import MediaPicker from "@/components/MediaPicker";

type BlogRichTextEditorProps = {
  value: string;
  placeholder?: string;
  imageAltPrompt?: string;
  imageAltLabel?: string;
  onChange: (value: string) => void;
};

export default function BlogRichTextEditor({
  value,
  placeholder,
  imageAltPrompt = "Alt text for this image",
  imageAltLabel = "Image alt text",
  onChange,
}: BlogRichTextEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingSelectionRef = useRef<
    | { mode: "visual"; from: number; to: number }
    | { mode: "text"; start: number; end: number }
    | null
  >(null);
  const activeImagePosRef = useRef<number | null>(null);
  const [selectedImageAlt, setSelectedImageAlt] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"visual" | "text">("visual");
  const apiBase = import.meta.env.VITE_API_URL?.replace("/api", "") || "";
  const maxImageBytes = 5 * 1024 * 1024;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Image.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            style: {
              default: null,
            },
          };
        },
      }).configure({ inline: false, allowBase64: false }),
      Table.configure({
        resizable: true,
        lastColumnResizable: false,
        allowTableNodeSelection: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: placeholder || "Write your story...",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "min-h-[100vh] overflow-y-auto rounded-lg border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      const selection = editor.state.selection;
      if (editor.isActive("image")) {
        activeImagePosRef.current = selection.from;
        setSelectedImageAlt(editor.getAttributes("image").alt || "");
      } else {
        activeImagePosRef.current = null;
        setSelectedImageAlt("");
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "<p></p>");
    }
  }, [editor, value]);

  if (!editor) return null;

  const captureSelection = () => {
    if (editorMode === "text") {
      const textarea = textAreaRef.current;
      if (textarea) {
        pendingSelectionRef.current = {
          mode: "text",
          start: textarea.selectionStart,
          end: textarea.selectionEnd,
        };
        return;
      }
    }
    const selection = editor.state.selection;
    pendingSelectionRef.current = {
      mode: "visual",
      from: selection.from,
      to: selection.to,
    };
  };

  const insertImage = (src: string, alt: string) => {
    const pending = pendingSelectionRef.current;
    if (pending?.mode === "text") {
      const imageHtml = `<img src="${src.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}" alt="${alt.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}">`;
      const start = Math.min(pending.start, value.length);
      const end = Math.min(pending.end, value.length);
      const nextValue = `${value.slice(0, start)}${imageHtml}${value.slice(end)}`;
      onChange(nextValue);
      pendingSelectionRef.current = null;
      requestAnimationFrame(() => {
        textAreaRef.current?.focus();
        textAreaRef.current?.setSelectionRange(start + imageHtml.length, start + imageHtml.length);
      });
      return;
    }

    const selection = pending?.mode === "visual"
      ? {
          from: Math.min(pending.from, editor.state.doc.content.size),
          to: Math.min(pending.to, editor.state.doc.content.size),
        }
      : null;
    const chain = editor.chain().focus();
    if (selection) chain.setTextSelection(selection);
    chain.setImage({ src, alt }).run();
    pendingSelectionRef.current = null;
  };

  const updateSelectedImageAlt = (alt: string) => {
    setSelectedImageAlt(alt);
    const position = activeImagePosRef.current;
    if (position === null) return;
    editor.commands.command(({ tr, state }) => {
      const node = state.doc.nodeAt(position);
      if (!node || node.type.name !== "image") return false;
      tr.setNodeMarkup(position, undefined, { ...node.attrs, alt });
      return true;
    });
  };

  const setLink = () => {
    const isAllowedScheme = (value: string) => {
      const match = value.trim().match(/^([a-z][a-z0-9+.-]*):/i);
      if (!match) return false;
      const scheme = match[1].toLowerCase();
      return scheme === "http" || scheme === "https" || scheme === "mailto";
    };

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const safePreviousUrl =
      previousUrl && isAllowedScheme(previousUrl) ? previousUrl : "";
    const url = window.prompt("Enter URL", safePreviousUrl);
    if (url === null) return;
    const trimmedUrl = url.trim();
    if (trimmedUrl === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    if (!isAllowedScheme(trimmedUrl)) {
      alert("Only http, https, or mailto links are allowed.");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmedUrl })
      .run();
  };

  const compressImage = async (file: File) => {
    const imageBitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(
      1,
      maxDim / Math.max(imageBitmap.width, imageBitmap.height)
    );
    const targetW = Math.round(imageBitmap.width * scale);
    const targetH = Math.round(imageBitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(imageBitmap, 0, 0, targetW, targetH);

    const blob: Blob | null = await new Promise(resolve =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
      type: "image/jpeg",
    });
  };

  const insertImageByUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }
    const alt = window.prompt(imageAltPrompt, "");
    if (alt === null) return;

    try {
      setIsUploading(true);
      const compressed = await compressImage(file);
      if (compressed.size > maxImageBytes) {
        alert("Image is too large. Please use an image under 5MB.");
        return;
      }
      const payload = new FormData();
      payload.append("image", compressed);
      const { data } = await api.post("/blogs/uploads", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (data?.url) {
        const fullUrl = data.url.startsWith("http")
          ? data.url
          : `${apiBase}${data.url}`;
        insertImage(fullUrl, alt);
      }
    } catch (error) {
      console.error("Image upload failed", error);
      alert("Image upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void insertImageByUpload(file);
    }
    if (e.target) e.target.value = "";
  };

  const getImageStyle = () => editor?.getAttributes("image")?.style || "";

  const applyImageStyle = (next: string) => {
    if (!editor?.isActive("image")) return;
    editor.chain().focus().updateAttributes("image", { style: next }).run();
  };

  const mergeImageStyle = (updates: string[]) => {
    const current = getImageStyle();
    const filtered = current
      .split(";")
      .map((s: string) => s.trim())
      .filter(Boolean)
      .filter(
        (s: string) =>
          !s.startsWith("width:") &&
          !s.startsWith("max-width:") &&
          !s.startsWith("margin-left:") &&
          !s.startsWith("margin-right:") &&
          !s.startsWith("display:")
      );
    const next = [...filtered, ...updates].join("; ");
    applyImageStyle(next ? `${next};` : "");
  };

  const setAlign = (align: "left" | "center" | "right") => {
    if (align === "left") {
      mergeImageStyle(["display:block", "margin-left:0", "margin-right:auto"]);
    } else if (align === "right") {
      mergeImageStyle(["display:block", "margin-left:auto", "margin-right:0"]);
    } else {
      mergeImageStyle([
        "display:block",
        "margin-left:auto",
        "margin-right:auto",
      ]);
    }
  };

  const setWidth = (width: "small" | "medium" | "full") => {
    if (width === "small") {
      mergeImageStyle(["width:40%", "max-width:520px"]);
    } else if (width === "medium") {
      mergeImageStyle(["width:70%", "max-width:900px"]);
    } else {
      mergeImageStyle(["width:100%", "max-width:100%"]);
    }
  };

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const addRowAfter = () => {
    editor.chain().focus().addRowAfter().run();
  };

  const addColumnAfter = () => {
    editor.chain().focus().addColumnAfter().run();
  };

  const deleteTable = () => {
    editor.chain().focus().deleteTable().run();
  };

  return (
    <div className="space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-card px-2 py-2">
        <button
          type="button"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            captureSelection();
            setMediaPickerOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 text-sm text-foreground hover:bg-muted/50"
          aria-label="Add Media"
        >
          <Images className="h-4 w-4" /> Add Media
        </button>
        <div className="flex" role="tablist" aria-label="Editor mode">
          <button
            type="button"
            role="tab"
            aria-selected={editorMode === "visual"}
            onClick={() => setEditorMode("visual")}
            className={`border border-border px-3 py-1.5 text-sm ${editorMode === "visual" ? "bg-muted font-medium text-foreground" : "bg-card text-muted-foreground"}`}
          >
            Visual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={editorMode === "text"}
            onClick={() => setEditorMode("text")}
            className={`border border-l-0 border-border px-3 py-1.5 text-sm ${editorMode === "text" ? "bg-muted font-medium text-foreground" : "bg-card text-muted-foreground"}`}
          >
            Text
          </button>
        </div>
      </div>
      {editorMode === "visual" && <div className="flex flex-wrap gap-1 border-x border-b border-border bg-muted/60 px-2 py-2 dark:bg-muted/30">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("bold")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("italic")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("strike")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Strike"
        >
          <Strikethrough className="w-4 h-4" />
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("heading", { level: 2 })
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Heading"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("heading", { level: 3 })
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("bulletList")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("orderedList")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Ordered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onClick={setLink}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("link")
              ? "bg-card text-primary"
              : "text-muted-foreground"
          }`}
          title="Link"
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            captureSelection();
            fileInputRef.current?.click();
          }}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            isUploading ? "text-muted-foreground/60" : "text-muted-foreground"
          }`}
          title="Insert Image"
          disabled={isUploading}
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onClick={insertTable}
          className="p-2 rounded-md text-muted-foreground hover:bg-muted/80 dark:hover:bg-muted/40"
          title="Insert Table"
        >
          <Table2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={addRowAfter}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("table")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Add Row"
          disabled={!editor.isActive("table")}
        >
          <Rows3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={addColumnAfter}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("table")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Add Column"
          disabled={!editor.isActive("table")}
        >
          <Columns3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={deleteTable}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("table")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Delete Table"
          disabled={!editor.isActive("table")}
        >
          <span className="text-xs font-semibold">Del</span>
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onClick={() => setAlign("left")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Align Left"
          disabled={!editor.isActive("image")}
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setAlign("center")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Align Center"
          disabled={!editor.isActive("image")}
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setAlign("right")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Align Right"
          disabled={!editor.isActive("image")}
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <div className="w-px bg-border mx-1" />
        <button
          type="button"
          onClick={() => setWidth("small")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Small"
          disabled={!editor.isActive("image")}
        >
          <Minimize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setWidth("medium")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Medium"
          disabled={!editor.isActive("image")}
        >
          <span className="text-xs font-semibold">70%</span>
        </button>
        <button
          type="button"
          onClick={() => setWidth("full")}
          className={`p-2 rounded-md hover:bg-muted/80 dark:hover:bg-muted/40 ${
            editor.isActive("image")
              ? "text-muted-foreground"
              : "text-muted-foreground/40"
          }`}
          title="Full"
          disabled={!editor.isActive("image")}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        {isUploading && (
          <span className="text-xs text-muted-foreground ml-2">
            Uploading...
          </span>
        )}
      </div>}
      {editorMode === "visual" && editor.isActive("image") && (
        <label className="flex items-center gap-3 border-x border-b border-border bg-muted/20 px-3 py-2 text-sm">
          <span className="shrink-0 font-medium">{imageAltLabel}</span>
          <input
            aria-label={imageAltLabel}
            value={selectedImageAlt}
            onChange={event => updateSelectedImageAlt(event.target.value)}
            className="min-w-0 flex-1 rounded border border-border bg-background px-2.5 py-1.5"
            placeholder="Describe this image"
          />
        </label>
      )}
      {editorMode === "visual" ? (
        <EditorContent editor={editor} />
      ) : (
        <textarea
          ref={textAreaRef}
          aria-label="Article HTML"
          value={value}
          onChange={event => onChange(event.target.value)}
          spellCheck={false}
          className="min-h-[100vh] w-full resize-y border-x border-b border-border bg-card px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus:outline-none"
        />
      )}
      <MediaPicker
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(url, media) => {
          const src = url.startsWith("http") ? url : `${apiBase}${url}`;
          const alt = media?.altText || media?.fileName?.replace(/\.[^.]+$/, "") || "";
          insertImage(src, alt);
          setMediaPickerOpen(false);
        }}
      />
    </div>
  );
}
