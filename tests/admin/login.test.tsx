import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminLoginPage from '@/app/admin/login/page';

// Mock next-auth/react
const mockSignIn = vi.fn();
vi.mock('next-auth/react', () => ({
    signIn: (...args: unknown[]) => mockSignIn(...args),
}));

// Mock next/navigation
const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockGet = vi.fn().mockReturnValue(null);
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        refresh: mockRefresh,
    }),
    useSearchParams: () => ({
        get: mockGet,
    }),
}));

describe('AdminLoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the login form correctly', () => {
        render(<AdminLoginPage />);

        expect(screen.getByRole('heading', { name: 'SMK Mudita' })).toBeInTheDocument();
        expect(screen.getAllByText(/Admin Panel/).length).toBeGreaterThan(0);
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Masuk ke Dashboard/i })).toBeInTheDocument();
    });

    it('has email and password inputs with correct types', () => {
        render(<AdminLoginPage />);

        const emailInput = screen.getByLabelText('Email');
        const passwordInput = screen.getByLabelText('Password');

        expect(emailInput).toHaveAttribute('type', 'email');
        expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('toggles password visibility when clicking the toggle button', async () => {
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        const passwordInput = screen.getByLabelText('Password');
        expect(passwordInput).toHaveAttribute('type', 'password');

        // Find the toggle button (the button inside the password field)
        const toggleButtons = screen.getAllByRole('button');
        const toggleButton = toggleButtons.find(btn =>
            btn.closest('div')?.querySelector('input[type="password"], input[type="text"]')
        );

        if (toggleButton) {
            await user.click(toggleButton);
            expect(passwordInput).toHaveAttribute('type', 'text');

            await user.click(toggleButton);
            expect(passwordInput).toHaveAttribute('type', 'password');
        }
    });

    it('updates input values on user typing', async () => {
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        const emailInput = screen.getByLabelText('Email');
        const passwordInput = screen.getByLabelText('Password');

        await user.type(emailInput, 'admin@smkmudita.sch.id');
        await user.type(passwordInput, 'admin123');

        expect(emailInput).toHaveValue('admin@smkmudita.sch.id');
        expect(passwordInput).toHaveValue('admin123');
    });

    it('calls signIn and redirects on successful login', async () => {
        mockSignIn.mockResolvedValue({ error: null });
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'admin@smkmudita.sch.id');
        await user.type(screen.getByLabelText('Password'), 'admin123');
        await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard/i }));

        await waitFor(() => {
            expect(mockSignIn).toHaveBeenCalledWith('credentials', {
                email: 'admin@smkmudita.sch.id',
                password: 'admin123',
                redirect: false,
            });
        });

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/admin/dashboard');
        });
    });

    it('displays error message on failed login', async () => {
        mockSignIn.mockResolvedValue({ error: 'CredentialsSignin' });
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'wrong@email.com');
        await user.type(screen.getByLabelText('Password'), 'wrongpass');
        await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard/i }));

        await waitFor(() => {
            expect(screen.getByText(/Email atau password salah/)).toBeInTheDocument();
        });

        expect(mockPush).not.toHaveBeenCalled();
    });

    it('shows loading state during form submission', async () => {
        // Make signIn hang to test loading state
        mockSignIn.mockImplementation(() => new Promise(() => { }));
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'admin@smkmudita.sch.id');
        await user.type(screen.getByLabelText('Password'), 'admin123');
        await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard/i }));

        await waitFor(() => {
            expect(screen.getByText('Memproses...')).toBeInTheDocument();
        });
    });

    it('uses callbackUrl from search params if available', async () => {
        mockGet.mockReturnValue('/admin/blog');
        mockSignIn.mockResolvedValue({ error: null });

        render(<AdminLoginPage />);
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'admin@smkmudita.sch.id');
        await user.type(screen.getByLabelText('Password'), 'admin123');
        await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard/i }));

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/admin/blog');
        });
    });

    it('handles network errors gracefully', async () => {
        mockSignIn.mockRejectedValue(new Error('Network error'));
        render(<AdminLoginPage />);
        const user = userEvent.setup();

        await user.type(screen.getByLabelText('Email'), 'admin@smkmudita.sch.id');
        await user.type(screen.getByLabelText('Password'), 'admin123');
        await user.click(screen.getByRole('button', { name: /Masuk ke Dashboard/i }));

        await waitFor(() => {
            expect(screen.getByText(/Terjadi kesalahan/)).toBeInTheDocument();
        });
    });
});
