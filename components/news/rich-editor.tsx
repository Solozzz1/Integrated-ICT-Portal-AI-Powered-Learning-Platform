"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Link from "@tiptap/extension-link"
import Image from "@tiptap/extension-image"
import { Button } from "@/components/ui/button"

interface RichEditorProps {
    value: string
    onChange: (html: string) => void
    onImageUpload?: (file: File) => Promise<string | void>
}

export function RichEditor({ value, onChange, onImageUpload }: RichEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Link.configure({ openOnClick: true, autolink: true, protocols: ["http", "https"] }),
            Image,
        ],
        content: value || "",
        immediatelyRender: false,
        onUpdate({ editor }) {
            onChange(editor.getHTML())
        },
    })

    if (!editor) return null

    const addLink = () => {
        const url = window.prompt("Enter URL") || ""
        if (!url) return
        editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
    }

    const clearLink = () => {
        editor.chain().focus().unsetLink().run()
    }

    const triggerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !onImageUpload) return
        const url = (await onImageUpload(file)) as string | undefined
        if (url) editor.chain().focus().setImage({ src: url }).run()
        e.currentTarget.value = ""
    }

    return (
        <div>
            <div className="flex flex-wrap gap-2 mb-2">
                <Button type="button" variant="outline" size="sm" onClick={() => editor.chain().focus().toggleBold().run()}>
                    Bold
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => editor.chain().focus().toggleItalic().run()}>
                    Italic
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => editor.chain().focus().toggleUnderline?.().run()}>
                    Underline
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => editor.chain().focus().toggleBulletList().run()}>
                    Bullets
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={addLink}>Link</Button>
                <Button type="button" variant="outline" size="sm" onClick={clearLink}>Unlink</Button>
                <label className="inline-flex items-center">
                    <input type="file" accept="image/*" className="hidden" onChange={triggerImage} />
                    <Button type="button" variant="outline" size="sm">Image</Button>
                </label>
            </div>
            <div className="border rounded min-h-[240px] p-3">
                <EditorContent editor={editor} />
            </div>
        </div>
    )
}


