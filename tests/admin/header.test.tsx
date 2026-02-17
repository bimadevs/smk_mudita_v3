import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminHeader from '@/components/admin/AdminHeader';

// Mock next-auth/react
const mockSignOut = vi.fn();
vi.mock('next-auth/react', () => ({
    signOut: (...args: unknown[]) => mockSignOut(...args),
    useSession: () => ({
        data: {
            user: {
                id: '1',
                name: 'Administrator',
                email: 'admin@smkmudita.sch.id',
                role: 'ADMIN',
            },
        },
        status: 'authenticated',
    }),
}));

describe('AdminHeader', () => {
    const mockOnToggleSidebar = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the header with user info', () => {
        render(<AdminHeader onToggleSidebar={mockOnToggleSidebar} />);

        expect(screen.getByText('Administrator')).toBeInTheDocument();
        expect(screen.getByText('ADMIN')).toBeInTheDocument();
    });

    it('displays user avatar with first letter of name', () => {
        render(<AdminHeader onToggleSidebar={mockOnToggleSidebar} />);

        expect(screen.getByText('A')).toBeInTheDocument();
    });

    it('shows breadcrumb navigation', () => {
        render(<AdminHeader onToggleSidebar={mockOnToggleSidebar} />);

        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('calls onToggleSidebar when hamburger is clicked', async () => {
        render(<AdminHeader onToggleSidebar={mockOnToggleSidebar} />);
        const user = userEvent.setup();

        // Find the hamburger button (the first button, which has the menu icon)
        const buttons = screen.getAllByRole('button');
        const hamburger = buttons[0]; // First button is the hamburger

        await user.click(hamburger);
        expect(mockOnToggleSidebar).toHaveBeenCalledTimes(1);
    });

    it('calls signOut when logout button is clicked', async () => {
        render(<AdminHeader onToggleSidebar={mockOnToggleSidebar} />);
        const user = userEvent.setup();

        const logoutButton = screen.getByTitle('Logout');
        await user.click(logoutButton);

        expect(mockSignOut).toHaveBeenCalledWith({ callbackUrl: '/admin/login' });
    });
});
