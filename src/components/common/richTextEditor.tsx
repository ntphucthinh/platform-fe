import { useEffect, useId } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Box, FormHelperText, IconButton, Typography } from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";

interface IRichTextEditorProps {
  value: string;
  onChange?: (value: string) => void;
  label?: string;
  readOnly?: boolean;
  characterLimit?: number;
}

const extensions = [StarterKit.configure({
  heading: false, blockquote: false, codeBlock: false, code: false,
  horizontalRule: false, strike: false, underline: false, link: false,
})];

function editorContent(value: string) {
  if (/<\/?[a-z][\s\S]*>/i.test(value)) return value;
  return {
    type: "doc",
    content: value.split("\n").map((text) => ({
      type: "paragraph",
      ...(text ? { content: [{ type: "text", text }] } : {}),
    })),
  };
}

export function RichTextEditor({ value, onChange, label, readOnly = false, characterLimit }: IRichTextEditorProps) {
  const labelId = useId();
  const helperId = useId();
  const characterCount = Array.from(value).length;
  const error = !readOnly && characterLimit !== undefined && characterCount > characterLimit;
  const editor = useEditor({
    extensions,
    content: editorContent(value),
    editable: !readOnly,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label ?? "Nội dung",
        ...(characterLimit !== undefined ? { "aria-describedby": helperId } : {}),
        "aria-invalid": String(error),
      },
    },
    onUpdate: ({ editor: current }) => onChange?.(current.isEmpty ? "" : current.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      bulletList: current?.isActive("bulletList") ?? false,
      orderedList: current?.isActive("orderedList") ?? false,
    }),
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML() && !(editor.isEmpty && !value)) {
      editor.commands.setContent(editorContent(value), { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <Box sx={{ minWidth: 0, width: "100%" }}>
      {label && <Typography id={labelId} variant="body2" sx={{ mb: 1, fontWeight: 600 }}>{label}</Typography>}
      <Box sx={{
        border: readOnly ? 0 : 1,
        borderColor: error ? "error.main" : "divider",
        borderRadius: "8px",
        "&:focus-within": readOnly ? {} : { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 1 },
        "& .tiptap": {
          p: readOnly ? 0 : 1.5, minHeight: readOnly ? 0 : 100, outline: "none",
          fontSize: "0.875rem", color: "text.primary", overflowWrap: "anywhere",
          "& p": { my: 0.5, whiteSpace: "pre-wrap" },
          "& ul, & ol": { pl: 3, my: 0.5 },
        },
      }}>
        {!readOnly && <Box role="toolbar" aria-label="Định dạng văn bản" sx={{ display: "flex", flexWrap: "wrap", borderBottom: 1, borderColor: "divider", p: 0.5 }}>
          <IconButton type="button" aria-label="In đậm" aria-pressed={active?.bold} color={active?.bold ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleBold().run()}><FormatBoldIcon /></IconButton>
          <IconButton type="button" aria-label="In nghiêng" aria-pressed={active?.italic} color={active?.italic ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleItalic().run()}><FormatItalicIcon /></IconButton>
          <IconButton type="button" aria-label="Danh sách dấu đầu dòng" aria-pressed={active?.bulletList} color={active?.bulletList ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleBulletList().run()}><FormatListBulletedIcon /></IconButton>
          <IconButton type="button" aria-label="Danh sách đánh số" aria-pressed={active?.orderedList} color={active?.orderedList ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><FormatListNumberedIcon /></IconButton>
        </Box>}
        <EditorContent editor={editor} />
      </Box>
      {!readOnly && characterLimit !== undefined && <FormHelperText id={helperId} error={error}>
        {characterCount}/{characterLimit} ký tự (bao gồm định dạng).{error ? " Vui lòng rút gọn nội dung." : ""}
      </FormHelperText>}
    </Box>
  );
}
