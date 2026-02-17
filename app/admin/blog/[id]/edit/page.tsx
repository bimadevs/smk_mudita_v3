'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import BlogEditor from '@/components/admin/BlogEditor';

export default function EditBlogPostPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [post, setPost] = useState<{
        id: string;
        title: string;
        excerpt: string;
        content: string;
        category: string;
        imageUrl: string | null;
        status: string;
        slug: string;
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchPost() {
            try {
                const res = await fetch(`/api/admin/blog/${id}`);
                if (!res.ok) {
                    setError('Artikel tidak ditemukan');
                    return;
                }
                const data = await res.json();
                setPost(data);
            } catch {
                setError('Gagal memuat artikel');
            } finally {
                setLoading(false);
            }
        }
        fetchPost();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                    </svg>
                </div>
                <p className="text-red-400 font-medium">{error || 'Artikel tidak ditemukan'}</p>
                <button
                    onClick={() => router.push('/admin/blog')}
                    className="mt-4 px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 transition-all text-sm font-medium"
                >
                    Kembali ke Daftar Blog
                </button>
            </div>
        );
    }

    return <BlogEditor mode="edit" initialData={post} />;
}
