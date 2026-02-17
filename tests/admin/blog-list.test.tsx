import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock next/navigation
const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
        refresh: mockRefresh,
    }),
    usePathname: () => '/admin/blog',
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Import component after mocks
import AdminBlogPage from '@/app/admin/blog/page';

describe('AdminBlogPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the blog list page header', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [],
                pagination: { total: 0, page: 1, limit: 20, totalPages: 0 },
            }),
        });

        render(<AdminBlogPage />);

        expect(screen.getByText('Blog')).toBeInTheDocument();
        expect(screen.getByText('Kelola semua artikel blog website')).toBeInTheDocument();
        expect(screen.getByText('Buat Artikel Baru')).toBeInTheDocument();
    });

    it('shows loading spinner while fetching', async () => {
        mockFetch.mockImplementation(() => new Promise(() => { }));

        render(<AdminBlogPage />);

        // Should show loading (spinner has animate-spin class)
        const spinner = document.querySelector('.animate-spin');
        expect(spinner).toBeInTheDocument();
    });

    it('shows empty state when no posts', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [],
                pagination: { total: 0, page: 1, limit: 20, totalPages: 0 },
            }),
        });

        render(<AdminBlogPage />);

        await waitFor(() => {
            expect(screen.getByText('Belum ada artikel')).toBeInTheDocument();
        });
    });

    it('renders posts in table', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [
                    {
                        id: '1',
                        title: 'Test Blog Post',
                        slug: 'test-blog-post',
                        excerpt: 'Test excerpt',
                        category: 'News',
                        status: 'PUBLISHED',
                        imageUrl: null,
                        createdAt: '2026-01-01T00:00:00Z',
                        publishedAt: '2026-01-01T00:00:00Z',
                        author: { id: '1', name: 'Admin', email: 'admin@test.com' },
                    },
                ],
                pagination: { total: 1, page: 1, limit: 20, totalPages: 1 },
            }),
        });

        render(<AdminBlogPage />);

        await waitFor(() => {
            expect(screen.getByText('Test Blog Post')).toBeInTheDocument();
            // 'News' appears in both the filter dropdown and the post category badge
            expect(screen.getAllByText('News').length).toBeGreaterThanOrEqual(1);
            expect(screen.getByText('Published')).toBeInTheDocument();
        });
    });

    it('handles search input', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [],
                pagination: { total: 0, page: 1, limit: 20, totalPages: 0 },
            }),
        });

        render(<AdminBlogPage />);
        const user = userEvent.setup();

        const searchInput = screen.getByPlaceholderText('Cari artikel...');
        await user.type(searchInput, 'test search');

        expect(searchInput).toHaveValue('test search');
    });

    it('shows delete confirmation modal', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [
                    {
                        id: '1',
                        title: 'Post to Delete',
                        slug: 'post-to-delete',
                        excerpt: 'Excerpt',
                        category: 'News',
                        status: 'DRAFT',
                        imageUrl: null,
                        createdAt: '2026-01-01T00:00:00Z',
                        publishedAt: null,
                        author: { id: '1', name: 'Admin', email: 'admin@test.com' },
                    },
                ],
                pagination: { total: 1, page: 1, limit: 20, totalPages: 1 },
            }),
        });

        render(<AdminBlogPage />);
        const user = userEvent.setup();

        await waitFor(() => {
            expect(screen.getByText('Post to Delete')).toBeInTheDocument();
        });

        // Click delete button
        const deleteButton = screen.getByTitle('Hapus');
        await user.click(deleteButton);

        expect(screen.getByText('Hapus Artikel?')).toBeInTheDocument();
        expect(screen.getByText('Ya, Hapus')).toBeInTheDocument();
        expect(screen.getByText('Batal')).toBeInTheDocument();
    });

    it('cancels delete when clicking Batal', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [
                    {
                        id: '1',
                        title: 'Post',
                        slug: 'post',
                        excerpt: 'Excerpt',
                        category: 'News',
                        status: 'DRAFT',
                        imageUrl: null,
                        createdAt: '2026-01-01T00:00:00Z',
                        publishedAt: null,
                        author: { id: '1', name: 'Admin', email: 'admin@test.com' },
                    },
                ],
                pagination: { total: 1, page: 1, limit: 20, totalPages: 1 },
            }),
        });

        render(<AdminBlogPage />);
        const user = userEvent.setup();

        await waitFor(() => {
            expect(screen.getByText('Post')).toBeInTheDocument();
        });

        const deleteButton = screen.getByTitle('Hapus');
        await user.click(deleteButton);

        expect(screen.getByText('Hapus Artikel?')).toBeInTheDocument();

        const cancelButton = screen.getByText('Batal');
        await user.click(cancelButton);

        expect(screen.queryByText('Hapus Artikel?')).not.toBeInTheDocument();
    });

    it('displays stats cards', async () => {
        mockFetch.mockResolvedValue({
            json: async () => ({
                posts: [
                    {
                        id: '1', title: 'P1', slug: 'p1', excerpt: 'E', category: 'News', status: 'PUBLISHED',
                        imageUrl: null, createdAt: '2026-01-01T00:00:00Z', publishedAt: '2026-01-01T00:00:00Z',
                        author: { id: '1', name: 'Admin', email: 'a@b.com' },
                    },
                    {
                        id: '2', title: 'P2', slug: 'p2', excerpt: 'E', category: 'Events', status: 'DRAFT',
                        imageUrl: null, createdAt: '2026-01-01T00:00:00Z', publishedAt: null,
                        author: { id: '1', name: 'Admin', email: 'a@b.com' },
                    },
                ],
                pagination: { total: 2, page: 1, limit: 20, totalPages: 1 },
            }),
        });

        render(<AdminBlogPage />);

        await waitFor(() => {
            expect(screen.getByText('Total Artikel')).toBeInTheDocument();
            // 'Dipublikasikan' appears in both stat card and status filter dropdown
            expect(screen.getAllByText('Dipublikasikan').length).toBeGreaterThanOrEqual(1);
            // 'Draft' appears in both stat card and status filter + post status badges
            expect(screen.getAllByText('Draft').length).toBeGreaterThanOrEqual(1);
        });
    });
});
