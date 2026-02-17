'use client';

import { useState } from 'react';
import { SessionProvider } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    // Login page gets a clean layout (no sidebar/header)
    if (pathname === '/admin/login') {
        return (
            <SessionProvider>{children}</SessionProvider>
        );
    }

    return (
        <SessionProvider>
            <div className="min-h-screen bg-slate-950 text-white">
                <AdminSidebar
                    isOpen={sidebarOpen}
                    collapsed={sidebarCollapsed}
                    onClose={() => setSidebarOpen(false)}
                    onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
                />

                {/* Main content area — margin adjusts based on collapsed state */}
                <div className={`min-h-screen flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64'}`}>
                    <AdminHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
                    <main className="flex-1 p-4 lg:p-6">
                        {children}
                    </main>
                </div>
            </div>
        </SessionProvider>
    );
}
