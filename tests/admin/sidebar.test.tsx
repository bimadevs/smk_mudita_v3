import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminSidebar from '@/components/admin/AdminSidebar';

// Mock next/navigation
let currentPathname = '/admin/dashboard';
vi.mock('next/navigation', () => ({
    usePathname: () => currentPathname,
}));

// Mock next/link
vi.mock('next/link', () => ({
    default: ({ children, href, onClick, className, ...props }: { children: React.ReactNode; href: string; onClick?: () => void; className?: string;[key: string]: unknown }) => (
        <a href={href} onClick={onClick} className={className} {...props}>
            {children}
        </a>
    ),
}));

describe('AdminSidebar', () => {
    const mockOnClose = vi.fn();
    const mockOnToggleCollapse = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        currentPathname = '/admin/dashboard';
    });

    it('renders the sidebar with logo and school name', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        expect(screen.getByText('SMK Mudita')).toBeInTheDocument();
        expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });

    it('renders all navigation items', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Blog')).toBeInTheDocument();
        expect(screen.getByText('Konten Website')).toBeInTheDocument();
        expect(screen.getByText('PPDB')).toBeInTheDocument();
        expect(screen.getByText('Pengaturan')).toBeInTheDocument();
    });

    it('has correct navigation links', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        expect(screen.getByText('Dashboard').closest('a')).toHaveAttribute('href', '/admin/dashboard');
        expect(screen.getByText('Blog').closest('a')).toHaveAttribute('href', '/admin/blog');
        expect(screen.getByText('PPDB').closest('a')).toHaveAttribute('href', '/admin/ppdb');
        expect(screen.getByText('Pengaturan').closest('a')).toHaveAttribute('href', '/admin/settings');
    });

    it('highlights the active navigation item', () => {
        currentPathname = '/admin/dashboard';
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const dashboardLink = screen.getByText('Dashboard').closest('a');
        expect(dashboardLink?.className).toContain('text-red-400');
    });

    it('has Lihat Website link', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const websiteLink = screen.getByText('Lihat Website');
        expect(websiteLink.closest('a')).toHaveAttribute('href', '/');
        expect(websiteLink.closest('a')).toHaveAttribute('target', '_blank');
    });

    it('shows mobile overlay when open', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const overlay = document.querySelector('.fixed.inset-0.bg-black\\/60');
        expect(overlay).toBeTruthy();
    });

    it('does not show mobile overlay when closed', () => {
        render(<AdminSidebar isOpen={false} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const overlay = document.querySelector('.fixed.inset-0.bg-black\\/60');
        expect(overlay).toBeFalsy();
    });

    it('calls onClose when overlay is clicked', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const overlay = document.querySelector('.fixed.inset-0.bg-black\\/60');
        if (overlay) {
            fireEvent.click(overlay);
            expect(mockOnClose).toHaveBeenCalledTimes(1);
        }
    });

    it('calls onClose when a navigation item is clicked', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        fireEvent.click(screen.getByText('Blog'));
        expect(mockOnClose).toHaveBeenCalled();
    });

    it('has collapse toggle button', () => {
        render(<AdminSidebar isOpen={true} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const collapseButton = screen.getByTitle('Kecilkan sidebar');
        expect(collapseButton).toBeInTheDocument();

        fireEvent.click(collapseButton);
        expect(mockOnToggleCollapse).toHaveBeenCalledTimes(1);
    });

    it('applies collapsed class when collapsed is true', () => {
        render(<AdminSidebar isOpen={false} collapsed={true} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const sidebar = document.querySelector('aside');
        expect(sidebar?.className).toContain('lg:w-[72px]');
    });

    it('applies expanded class when collapsed is false', () => {
        render(<AdminSidebar isOpen={false} collapsed={false} onClose={mockOnClose} onToggleCollapse={mockOnToggleCollapse} />);

        const sidebar = document.querySelector('aside');
        expect(sidebar?.className).toContain('lg:w-64');
    });
});
