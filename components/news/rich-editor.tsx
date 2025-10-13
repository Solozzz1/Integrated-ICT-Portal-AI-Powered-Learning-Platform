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
            StarterKit.configure({
                link: false, // Disable the default link extension
            }),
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
        console.log('Image upload triggered:', file)
        if (!file || !onImageUpload) {
            console.log('No file or onImageUpload function')
            return
        }
        try {
            const url = (await onImageUpload(file)) as string | undefined
            console.log('Image upload result:', url)
            if (url) {
                editor.chain().focus().setImage({ src: url }).run()
                console.log('Image added to editor')
            }
        } catch (error) {
            console.error('Image upload error:', error)
        }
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
                    <Button type="button" variant="outline" size="sm" className="bg-blue-50 hover:bg-blue-100 border-blue-200">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Upload Image
                    </Button>
                </label>
            </div>
            <div className="border rounded min-h-[240px] p-3">
                <EditorContent editor={editor} />
            </div>
        </div>
    )
}


