'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';

export default function LayoutShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname.startsWith('/admin');

    // Admin routes get no Navbar/Footer — those are handled by admin/layout.tsx
    if (isAdmin) {
        return <>{children}</>;
    }

    return (
        <ThemeProvider>
            <Navbar />
            {children}
            <Footer />
        </ThemeProvider>
    );
}
