'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageResize from 'tiptap-extension-resize-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface BlogEditorProps {
    initialData?: {
        id?: string;
        title: string;
        excerpt: string;
        content: string;
        category: string;
        imageUrl: string | null;
        status: string;
        slug?: string;
    };
    mode: 'create' | 'edit';
}

const CATEGORIES = ['News', 'Events', 'Achievements', 'Academic', 'Arts'];

// Editor Toolbar — uses onMouseDown to prevent focus theft from editor
function EditorToolbar({ editor }: { editor: Editor | null }) {
    if (!editor) return null;

    // Helper: prevents button from stealing focus from the editor
    const preventFocusLoss = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleAddLink = () => {
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('Masukkan URL link:', previousUrl);
        if (url === null) return;
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        }
    };

    const handleAddImageURL = () => {
        const url = window.prompt('Masukkan URL gambar:');
        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    };

    const handleUploadImage = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            const formData = new FormData();
            formData.append('file', file);
            try {
                const res = await fetch('/api/admin/blog/upload', {
                    method: 'POST',
                    body: formData,
                });
                const data = await res.json();
                if (data.url) {
                    editor.chain().focus().setImage({ src: data.url }).run();
                }
            } catch (err) {
                console.error('Upload failed:', err);
                alert('Gagal mengupload gambar');
            }
        };
        input.click();
    };

    // Toolbar button with onMouseDown to prevent focus loss
    const Btn = ({
        action,
        active = false,
        disabled = false,
        title,
        children,
    }: {
        action: () => void;
        active?: boolean;
        disabled?: boolean;
        title: string;
        children: React.ReactNode;
    }) => (
        <button
            type="button"
            title={title}
            disabled={disabled}
            className={`p-2 rounded-lg transition-all duration-150 ${active
                ? 'bg-red-500/20 text-red-400'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onMouseDown={(e) => {
                preventFocusLoss(e);
                action();
            }}
        >
            {children}
        </button>
    );

    const Divider = () => <div className="w-px bg-white/10 mx-1 self-stretch" />;

    return (
        <div className="border-b border-white/10 bg-slate-800/50 px-2 py-1.5 flex flex-wrap gap-0.5 items-center">
            {/* Bold */}
            <Btn action={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Tebal (Ctrl+B)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z" /></svg>
            </Btn>
            {/* Italic */}
            <Btn action={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Miring (Ctrl+I)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z" /></svg>
            </Btn>
            {/* Underline */}
            <Btn action={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Garis Bawah (Ctrl+U)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z" /></svg>
            </Btn>
            {/* Strikethrough */}
            <Btn action={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Coret">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z" /></svg>
            </Btn>

            <Divider />

            {/* Headings — user-friendly names */}
            <Btn action={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Judul Besar">
                <span className="text-xs font-bold leading-none">Judul</span>
            </Btn>
            <Btn action={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Sub Judul">
                <span className="text-xs font-bold leading-none">Sub Judul</span>
            </Btn>
            <Btn action={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} active={editor.isActive('heading', { level: 4 })} title="Judul Kecil">
                <span className="text-xs font-bold leading-none">Kecil</span>
            </Btn>

            <Divider />

            {/* Lists */}
            <Btn action={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Poin (Bullet)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Nomor (1, 2, 3)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Kutipan">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" /></svg>
            </Btn>

            <Divider />

            {/* Alignment */}
            <Btn action={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Rata Kiri">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Rata Tengah">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M7 15v2h10v-2H7zm-4 6h18v-2H3v2zm0-8h18v-2H3v2zm4-6v2h10V7H7zM3 3v2h18V3H3z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Rata Kanan">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M3 21h18v-2H3v2zm6-4h12v-2H9v2zm-6-4h18v-2H3v2zm6-4h12V7H9v2zM3 3v2h18V3H3z" /></svg>
            </Btn>

            <Divider />

            {/* Media */}
            <Btn action={handleAddLink} active={editor.isActive('link')} title="Sisipkan Link">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" /></svg>
            </Btn>
            <Btn action={handleAddImageURL} title="Gambar dari URL">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" /></svg>
            </Btn>
            <Btn action={handleUploadImage} title="Upload Gambar">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" /></svg>
            </Btn>

            <Divider />

            {/* Utilities */}
            <Btn action={() => editor.chain().focus().setHorizontalRule().run()} title="Garis Pembatas">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M4 11h16v2H4z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo (Ctrl+Z)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z" /></svg>
            </Btn>
            <Btn action={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo (Ctrl+Y)">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z" /></svg>
            </Btn>
        </div>
    );
}

export default function BlogEditor({ initialData, mode }: BlogEditorProps) {
    const router = useRouter();
    const [title, setTitle] = useState(initialData?.title || '');
    const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
    const [category, setCategory] = useState(initialData?.category || CATEGORIES[0]);
    const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
    const [imageUploading, setImageUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3, 4] },
            }),
            ImageResize,
            Link.configure({ openOnClick: false, autolink: true }),
            Placeholder.configure({ placeholder: 'Mulai menulis artikel...' }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Underline,
        ],
        content: initialData?.content || '',
        editorProps: {
            attributes: {
                class: 'tiptap max-w-none min-h-[400px] px-6 py-4 focus:outline-none',
            },
        },
    });

    // Auto-clear message after 5 seconds
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleFeaturedImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImageUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/admin/blog/upload', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.url) {
                setImageUrl(data.url);
            } else {
                setMessage({ type: 'error', text: data.error || 'Gagal mengupload gambar' });
            }
        } catch {
            setMessage({ type: 'error', text: 'Gagal mengupload gambar' });
        } finally {
            setImageUploading(false);
        }
    }, []);

    const handleSave = useCallback(async (status: 'DRAFT' | 'PUBLISHED') => {
        if (!title.trim()) {
            setMessage({ type: 'error', text: 'Judul artikel wajib diisi' });
            return;
        }
        if (!excerpt.trim()) {
            setMessage({ type: 'error', text: 'Ringkasan artikel wajib diisi' });
            return;
        }
        if (!editor?.getHTML() || editor.isEmpty) {
            setMessage({ type: 'error', text: 'Konten artikel wajib diisi' });
            return;
        }

        setSaving(true);
        setMessage(null);

        try {
            const body = {
                title: title.trim(),
                excerpt: excerpt.trim(),
                content: editor.getHTML(),
                category,
                imageUrl: imageUrl || null,
                status,
            };

            const url = mode === 'edit'
                ? `/api/admin/blog/${initialData?.id}`
                : '/api/admin/blog';

            const res = await fetch(url, {
                method: mode === 'edit' ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            let data;
            try {
                const text = await res.text();
                data = text ? JSON.parse(text) : {};
            } catch {
                console.error('Failed to parse response:', res.status, res.statusText);
                setMessage({ type: 'error', text: `Server error (${res.status}): ${res.statusText || 'Respon tidak valid'}` });
                return;
            }

            if (!res.ok) {
                setMessage({ type: 'error', text: data.error || 'Gagal menyimpan artikel' });
                return;
            }

            setMessage({
                type: 'success',
                text: status === 'PUBLISHED'
                    ? 'Artikel berhasil dipublikasikan!'
                    : 'Draft berhasil disimpan!',
            });

            setTimeout(() => {
                router.push('/admin/blog');
                router.refresh();
            }, 1000);
        } catch {
            setMessage({ type: 'error', text: 'Terjadi kesalahan saat menyimpan' });
        } finally {
            setSaving(false);
        }
    }, [title, excerpt, editor, category, imageUrl, mode, initialData?.id, router]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/admin/blog')}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                        title="Kembali"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </button>
                    <h1 className="text-xl font-bold text-white">
                        {mode === 'create' ? 'Buat Artikel Baru' : 'Edit Artikel'}
                    </h1>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleSave('DRAFT')}
                        disabled={saving}
                        className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium disabled:opacity-50"
                    >
                        {saving ? 'Menyimpan...' : 'Simpan Draft'}
                    </button>
                    <button
                        onClick={() => handleSave('PUBLISHED')}
                        disabled={saving}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-500 hover:to-red-600 transition-all text-sm font-medium shadow-lg shadow-red-600/20 disabled:opacity-50"
                    >
                        {saving ? 'Menyimpan...' : 'Publikasikan'}
                    </button>
                </div>
            </div>

            {/* Message */}
            {message && (
                <div className={`p-4 rounded-xl text-sm font-medium ${message.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Main Editor Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
                {/* Left: Editor */}
                <div className="space-y-4">
                    {/* Title */}
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Judul artikel..."
                        className="w-full text-3xl font-bold bg-transparent text-white placeholder-slate-600 border-none outline-none py-2"
                    />

                    {/* Rich Text Editor */}
                    <div className="bg-slate-900 rounded-xl border border-white/10 overflow-hidden">
                        <EditorToolbar editor={editor} />
                        <EditorContent editor={editor} />
                    </div>
                </div>

                {/* Right: Sidebar settings */}
                <div className="space-y-4">
                    {/* Category */}
                    <div className="bg-white/5 rounded-xl border border-white/5 p-4">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Kategori</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Featured Image */}
                    <div className="bg-white/5 rounded-xl border border-white/5 p-4">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Gambar Utama</label>
                        {imageUrl ? (
                            <div className="relative group">
                                <img
                                    src={imageUrl}
                                    alt="Featured"
                                    className="w-full h-40 object-cover rounded-lg"
                                />
                                <button
                                    onClick={() => setImageUrl('')}
                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-white/10 rounded-lg cursor-pointer hover:border-white/20 transition-colors">
                                {imageUploading ? (
                                    <span className="text-sm text-slate-400">Mengupload...</span>
                                ) : (
                                    <>
                                        <svg className="w-8 h-8 text-slate-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                                        </svg>
                                        <span className="text-sm text-slate-500">Upload gambar utama</span>
                                        <span className="text-xs text-slate-600 mt-1">JPEG, PNG, GIF, WebP (max 5MB)</span>
                                    </>
                                )}
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFeaturedImageUpload}
                                    disabled={imageUploading}
                                />
                            </label>
                        )}
                        <input
                            type="text"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            placeholder="Atau masukkan URL gambar..."
                            className="w-full mt-2 bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40 placeholder-slate-600"
                        />
                    </div>

                    {/* Excerpt */}
                    <div className="bg-white/5 rounded-xl border border-white/5 p-4">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Ringkasan</label>
                        <textarea
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            placeholder="Tulis ringkasan singkat artikel..."
                            rows={4}
                            className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/40 placeholder-slate-600 resize-none"
                        />
                        <p className="text-xs text-slate-600 mt-1">{excerpt.length}/300 karakter</p>
                    </div>

                    {/* Status info */}
                    {mode === 'edit' && initialData?.status && (
                        <div className="bg-white/5 rounded-xl border border-white/5 p-4">
                            <label className="block text-sm font-medium text-slate-400 mb-2">Status</label>
                            <span className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full ${initialData.status === 'PUBLISHED'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                <span className={`w-2 h-2 rounded-full ${initialData.status === 'PUBLISHED' ? 'bg-emerald-400' : 'bg-amber-400'
                                    }`} />
                                {initialData.status === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
