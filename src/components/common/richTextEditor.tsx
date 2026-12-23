import { useEffect, useId, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormHelperText, IconButton, TextField, Typography } from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { richTextLinkSchema } from "@/schemas/common/richTextLinkSchema";
import type { IRichTextLinkFormData } from "@/types/ui/richTextEditor";

interface IRichTextEditorProps {
  value: string;
  onChange?: (value: string) => void;
  label?: string;
  readOnly?: boolean;
  characterLimit?: number;
}

const extensions = [StarterKit.configure({
  heading: false, blockquote: false, codeBlock: false, code: false,
  horizontalRule: false, strike: false,
  link: { HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" } },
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
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<IRichTextLinkFormData>({
    resolver: yupResolver(richTextLinkSchema),
    defaultValues: { url: "" },
  });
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
      underline: current?.isActive("underline") ?? false,
      bulletList: current?.isActive("bulletList") ?? false,
      orderedList: current?.isActive("orderedList") ?? false,
      link: current?.isActive("link") ?? false,
    }),
  });

  const openLinkDialog = () => {
    if (!editor) return;
    if (editor.isActive("link")) editor.commands.extendMarkRange("link");
    reset({ url: String(editor.getAttributes("link").href ?? "") });
    setLinkDialogOpen(true);
  };

  const saveLink = handleSubmit(({ url }) => {
    if (!editor) return;
    if (editor.state.selection.empty) {
      editor.chain().focus().insertContent({
        type: "text",
        text: url,
        marks: [{ type: "link", attrs: { href: url } }],
      }).run();
    } else {
      editor.chain().focus().setLink({ href: url }).run();
    }
    setLinkDialogOpen(false);
  });

  const removeLink = () => {
    editor?.chain().focus().unsetLink().run();
    setLinkDialogOpen(false);
  };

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
          "& a": { color: "primary.main", textDecoration: "underline", textUnderlineOffset: "2px", cursor: "pointer" },
        },
      }}>
        {!readOnly && <Box role="toolbar" aria-label="Định dạng văn bản" sx={{ display: "flex", flexWrap: "wrap", borderBottom: 1, borderColor: "divider", p: 0.5 }}>
          <IconButton type="button" aria-label="In đậm" aria-pressed={active?.bold} color={active?.bold ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleBold().run()}><FormatBoldIcon /></IconButton>
          <IconButton type="button" aria-label="In nghiêng" aria-pressed={active?.italic} color={active?.italic ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleItalic().run()}><FormatItalicIcon /></IconButton>
          <IconButton type="button" aria-label="Gạch chân" aria-pressed={active?.underline} color={active?.underline ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleUnderline().run()}><FormatUnderlinedIcon /></IconButton>
          <IconButton type="button" aria-label="Danh sách dấu đầu dòng" aria-pressed={active?.bulletList} color={active?.bulletList ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleBulletList().run()}><FormatListBulletedIcon /></IconButton>
          <IconButton type="button" aria-label="Danh sách đánh số" aria-pressed={active?.orderedList} color={active?.orderedList ? "primary" : "default"} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><FormatListNumberedIcon /></IconButton>
          <IconButton type="button" aria-label={active?.link ? "Sửa liên kết" : "Thêm liên kết"} aria-pressed={active?.link} color={active?.link ? "primary" : "default"} onMouseDown={(event) => event.preventDefault()} onClick={openLinkDialog}><LinkIcon /></IconButton>
        </Box>}
        <EditorContent editor={editor} />
      </Box>
      {!readOnly && characterLimit !== undefined && <FormHelperText id={helperId} error={error}>
        {characterCount}/{characterLimit} ký tự (bao gồm định dạng).{error ? " Vui lòng rút gọn nội dung." : ""}
      </FormHelperText>}
      {!readOnly && <Dialog open={linkDialogOpen} onClose={() => setLinkDialogOpen(false)} fullWidth maxWidth="xs">
        <Box component="form" noValidate onSubmit={saveLink}>
          <DialogTitle>{active?.link ? "Sửa liên kết" : "Thêm liên kết"}</DialogTitle>
          <DialogContent>
            <TextField
              {...register("url")}
              autoFocus
              fullWidth
              label="Đường dẫn URL"
              placeholder="https://example.com"
              error={Boolean(errors.url)}
              helperText={errors.url?.message}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            {active?.link && <Button type="button" color="error" startIcon={<LinkOffIcon />} onClick={removeLink}>Gỡ liên kết</Button>}
            <Button type="button" onClick={() => setLinkDialogOpen(false)}>Hủy</Button>
            <Button type="submit" variant="contained">Lưu liên kết</Button>
          </DialogActions>
        </Box>
      </Dialog>}
    </Box>
  );
}
