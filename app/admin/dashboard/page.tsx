import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';

export default async function AdminDashboardPage() {
    const session = await auth();

    if (!session) {
        redirect('/admin/login');
    }

    // Fetch real data from database
    const [
        totalPosts,
        publishedPosts,
        draftPosts,
        recentPosts,
        totalUsers,
        categoryCounts,
    ] = await Promise.all([
        prisma.blogPost.count(),
        prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
        prisma.blogPost.count({ where: { status: 'DRAFT' } }),
        prisma.blogPost.findMany({
            take: 5,
            orderBy: { updatedAt: 'desc' },
            include: { author: { select: { name: true } } },
        }),
        prisma.user.count(),
        prisma.blogPost.groupBy({
            by: ['category'],
            _count: { category: true },
            orderBy: { _count: { category: 'desc' } },
        }),
    ]);

    const stats = [
        {
            title: 'Total Artikel',
            value: totalPosts.toString(),
            change: `${publishedPosts} dipublikasi, ${draftPosts} draft`,
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" />
                </svg>
            ),
            color: 'from-emerald-500 to-emerald-600',
            shadowColor: 'shadow-emerald-500/25',
        },
        {
            title: 'Artikel Terpublikasi',
            value: publishedPosts.toString(),
            change: publishedPosts > 0 ? 'Aktif di halaman blog' : 'Belum ada yang dipublikasi',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
            ),
            color: 'from-blue-500 to-blue-600',
            shadowColor: 'shadow-blue-500/25',
        },
        {
            title: 'Draft Artikel',
            value: draftPosts.toString(),
            change: draftPosts > 0 ? 'Menunggu dipublikasi' : 'Tidak ada draft',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
            ),
            color: 'from-amber-500 to-amber-600',
            shadowColor: 'shadow-amber-500/25',
        },
        {
            title: 'Total Pengguna',
            value: totalUsers.toString(),
            change: 'Admin terdaftar',
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                </svg>
            ),
            color: 'from-purple-500 to-purple-600',
            shadowColor: 'shadow-purple-500/25',
        },
    ];

    const quickActions = [
        { name: 'Tulis Artikel Baru', href: '/admin/blog/new', icon: '✍️' },
        { name: 'Kelola Artikel', href: '/admin/blog', icon: '📝' },
        { name: 'Konten Website', href: '/admin/content', icon: '🌐' },
        { name: 'Pengaturan', href: '/admin/settings', icon: '⚙️' },
    ];

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (date: Date) => {
        return new Date(date).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-red-600/10 via-red-500/5 to-transparent rounded-2xl border border-red-500/10 p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white font-display">
                            Selamat Datang, {session.user?.name || 'Admin'}! 👋
                        </h1>
                        <p className="text-slate-400 mt-1">
                            Kelola website SMK Mudita Singkawang dari dashboard ini.
                        </p>
                    </div>
                    <div className="hidden sm:block text-right">
                        <p className="text-xs text-slate-500">
                            {new Date().toLocaleDateString('id-ID', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div
                        key={stat.title}
                        className="bg-white/5 backdrop-blur rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-all duration-300"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} ${stat.shadowColor} shadow-lg`}>
                                <span className="text-white">{stat.icon}</span>
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                        <p className="text-sm text-slate-400 mt-1">{stat.title}</p>
                        <p className="text-xs text-slate-500 mt-2">{stat.change}</p>
                    </div>
                ))}
            </div>

            {/* Quick Actions + Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="bg-white/5 backdrop-blur rounded-2xl border border-white/5 p-6">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
                        </svg>
                        Aksi Cepat
                    </h2>
                    <div className="space-y-2">
                        {quickActions.map((action) => (
                            <Link
                                key={action.name}
                                href={action.href}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-200 group"
                            >
                                <span className="text-lg">{action.icon}</span>
                                <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                                    {action.name}
                                </span>
                                <svg className="w-4 h-4 text-slate-600 group-hover:text-slate-400 ml-auto transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                </svg>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white/5 backdrop-blur rounded-2xl border border-white/5 p-6">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                        Artikel Terbaru
                    </h2>

                    {recentPosts.length > 0 ? (
                        <div className="space-y-3">
                            {recentPosts.map((post) => (
                                <Link
                                    key={post.id}
                                    href={`/admin/blog/${post.id}/edit`}
                                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all duration-200 group"
                                >
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${post.status === 'PUBLISHED' ? 'bg-emerald-400' : 'bg-amber-400'
                                        }`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-white font-medium truncate group-hover:text-blue-300 transition-colors">
                                            {post.title}
                                        </p>
                                        <div className="flex items-center gap-3 mt-0.5">
                                            <span className="text-xs text-slate-500">
                                                {post.author.name}
                                            </span>
                                            <span className="text-xs text-slate-600">•</span>
                                            <span className="text-xs text-slate-500">
                                                {formatDate(post.updatedAt)}
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md flex-shrink-0 ${post.status === 'PUBLISHED'
                                            ? 'bg-emerald-500/10 text-emerald-400'
                                            : 'bg-amber-500/10 text-amber-400'
                                        }`}>
                                        {post.status === 'PUBLISHED' ? 'Publik' : 'Draft'}
                                    </span>
                                </Link>
                            ))}
                            <Link
                                href="/admin/blog"
                                className="flex items-center justify-center gap-2 p-2.5 mt-2 rounded-xl border border-white/5 hover:bg-white/5 transition-all text-sm text-slate-400 hover:text-white"
                            >
                                Lihat semua artikel
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                </svg>
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9.75m3 0h-3m-2.25 0H5.625c-.621 0-1.125-.504-1.125-1.125V4.125c0-.621.504-1.125 1.125-1.125h9.75c.621 0 1.125.504 1.125 1.125v7.5M12 10.5h.008v.008H12v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                </svg>
                            </div>
                            <p className="text-slate-400 text-sm">Belum ada artikel</p>
                            <p className="text-slate-600 text-xs mt-1">
                                Mulai menulis artikel pertama Anda
                            </p>
                            <Link
                                href="/admin/blog/new"
                                className="mt-4 text-sm text-red-400 hover:text-red-300 font-medium"
                            >
                                + Tulis Artikel Baru
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Category Distribution + System Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Distribution */}
                <div className="bg-white/5 backdrop-blur rounded-2xl border border-white/5 p-6">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" />
                        </svg>
                        Kategori Artikel
                    </h2>
                    {categoryCounts.length > 0 ? (
                        <div className="space-y-3">
                            {categoryCounts.map((cat) => {
                                const percentage = totalPosts > 0 ? Math.round((cat._count.category / totalPosts) * 100) : 0;
                                return (
                                    <div key={cat.category} className="group">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-sm text-slate-300 capitalize">{cat.category}</span>
                                            <span className="text-xs text-slate-500">{cat._count.category} artikel ({percentage}%)</span>
                                        </div>
                                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-slate-500 text-sm text-center py-8">Belum ada kategori</p>
                    )}
                </div>

                {/* System Info */}
                <div className="bg-white/5 backdrop-blur rounded-2xl border border-white/5 p-6">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                        </svg>
                        Informasi Sistem
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/5">
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Framework</p>
                            <p className="text-sm text-white mt-1 font-medium">Next.js 16</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5">
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Database</p>
                            <p className="text-sm text-white mt-1 font-medium">PostgreSQL + Prisma</p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5">
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Status</p>
                            <p className="text-sm text-emerald-400 mt-1 font-medium flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                Online
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-white/5">
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Terakhir Diperbarui</p>
                            <p className="text-sm text-white mt-1 font-medium">
                                {recentPosts.length > 0
                                    ? `${formatDate(recentPosts[0].updatedAt)}, ${formatTime(recentPosts[0].updatedAt)}`
                                    : '-'
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
