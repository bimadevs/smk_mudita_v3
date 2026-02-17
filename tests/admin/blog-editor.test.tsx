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
}));

// Mock TipTap
vi.mock('@tiptap/react', () => ({
    useEditor: () => ({
        chain: () => ({
            focus: () => ({
                toggleBold: () => ({ run: vi.fn() }),
                toggleItalic: () => ({ run: vi.fn() }),
                toggleUnderline: () => ({ run: vi.fn() }),
                toggleStrike: () => ({ run: vi.fn() }),
                toggleHeading: () => ({ run: vi.fn() }),
                toggleBulletList: () => ({ run: vi.fn() }),
                toggleOrderedList: () => ({ run: vi.fn() }),
                toggleBlockquote: () => ({ run: vi.fn() }),
                setTextAlign: () => ({ run: vi.fn() }),
                setImage: () => ({ run: vi.fn() }),
                setHorizontalRule: () => ({ run: vi.fn() }),
                extendMarkRange: () => ({ setLink: () => ({ run: vi.fn() }), unsetLink: () => ({ run: vi.fn() }) }),
                undo: () => ({ run: vi.fn() }),
                redo: () => ({ run: vi.fn() }),
            }),
        }),
        isActive: () => false,
        getAttributes: () => ({}),
        getHTML: () => '<p>Test content</p>',
        isEmpty: false,
        can: () => ({ undo: () => true, redo: () => true }),
    }),
    EditorContent: ({ editor }: { editor: unknown }) => <div data-testid="editor-content">{editor ? 'Editor loaded' : 'No editor'}</div>,
}));

vi.mock('@tiptap/starter-kit', () => ({
    default: { configure: () => ({}) },
}));

vi.mock('@tiptap/extension-image', () => ({
    default: { configure: () => ({}) },
}));

vi.mock('@tiptap/extension-link', () => ({
    default: { configure: () => ({}) },
}));

vi.mock('@tiptap/extension-placeholder', () => ({
    default: { configure: () => ({}) },
}));

vi.mock('@tiptap/extension-text-align', () => ({
    default: { configure: () => ({}) },
}));

vi.mock('@tiptap/extension-underline', () => ({
    default: {},
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Import after mocks
import BlogEditor from '@/components/admin/BlogEditor';

describe('BlogEditor Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders create mode with correct title', () => {
        render(<BlogEditor mode="create" />);
        expect(screen.getByText('Buat Artikel Baru')).toBeInTheDocument();
    });

    it('renders edit mode with correct title', () => {
        render(
            <BlogEditor
                mode="edit"
                initialData={{
                    id: '1',
                    title: 'Existing Post',
                    excerpt: 'Existing excerpt',
                    content: '<p>content</p>',
                    category: 'News',
                    imageUrl: null,
                    status: 'DRAFT',
                }}
            />
        );
        expect(screen.getByText('Edit Artikel')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
        render(<BlogEditor mode="create" />);

        // Title input
        expect(screen.getByPlaceholderText('Judul artikel...')).toBeInTheDocument();
        // Category selector
        expect(screen.getByText('Kategori')).toBeInTheDocument();
        // Featured image section
        expect(screen.getByText('Gambar Utama')).toBeInTheDocument();
        // Excerpt
        expect(screen.getByText('Ringkasan')).toBeInTheDocument();
        // Action buttons
        expect(screen.getByText('Simpan Draft')).toBeInTheDocument();
        expect(screen.getByText('Publikasikan')).toBeInTheDocument();
    });

    it('pre-fills form fields in edit mode', () => {
        render(
            <BlogEditor
                mode="edit"
                initialData={{
                    id: '1',
                    title: 'My Test Title',
                    excerpt: 'My test excerpt',
                    content: '<p>content</p>',
                    category: 'Events',
                    imageUrl: '/uploads/test.jpg',
                    status: 'PUBLISHED',
                }}
            />
        );

        expect(screen.getByDisplayValue('My Test Title')).toBeInTheDocument();
        expect(screen.getByDisplayValue('My test excerpt')).toBeInTheDocument();
    });

    it('updates title on typing', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        const titleInput = screen.getByPlaceholderText('Judul artikel...');
        await user.type(titleInput, 'New Blog Post Title');

        expect(titleInput).toHaveValue('New Blog Post Title');
    });

    it('updates excerpt on typing', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        const excerptInput = screen.getByPlaceholderText('Tulis ringkasan singkat artikel...');
        await user.type(excerptInput, 'My excerpt text');

        expect(excerptInput).toHaveValue('My excerpt text');
    });

    it('changes category selection', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        const categorySelect = screen.getByRole('combobox');
        await user.selectOptions(categorySelect, 'Events');

        expect(categorySelect).toHaveValue('Events');
    });

    it('shows validation error when title is empty on save', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        await user.click(screen.getByText('Simpan Draft'));

        await waitFor(() => {
            expect(screen.getByText('Judul artikel wajib diisi')).toBeInTheDocument();
        });
    });

    it('shows validation error when excerpt is empty on publish', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        const titleInput = screen.getByPlaceholderText('Judul artikel...');
        await user.type(titleInput, 'Test Title');

        await user.click(screen.getByText('Publikasikan'));

        await waitFor(() => {
            expect(screen.getByText('Ringkasan artikel wajib diisi')).toBeInTheDocument();
        });
    });

    it('calls fetch with correct data on save draft', async () => {
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ id: '1', title: 'Test', status: 'DRAFT' }),
        });

        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        await user.type(screen.getByPlaceholderText('Judul artikel...'), 'My New Article');
        await user.type(screen.getByPlaceholderText('Tulis ringkasan singkat artikel...'), 'Short summary');

        await user.click(screen.getByText('Simpan Draft'));

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith(
                '/api/admin/blog',
                expect.objectContaining({
                    method: 'POST',
                    body: expect.stringContaining('"status":"DRAFT"'),
                })
            );
        });
    });

    it('shows success message after saving', async () => {
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ id: '1', title: 'Test', status: 'DRAFT' }),
        });

        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        await user.type(screen.getByPlaceholderText('Judul artikel...'), 'My Article');
        await user.type(screen.getByPlaceholderText('Tulis ringkasan singkat artikel...'), 'Summary');

        await user.click(screen.getByText('Simpan Draft'));

        await waitFor(() => {
            expect(screen.getByText('Draft berhasil disimpan!')).toBeInTheDocument();
        });
    });

    it('shows error message on save failure', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            json: async () => ({ error: 'Server error' }),
        });

        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        await user.type(screen.getByPlaceholderText('Judul artikel...'), 'My Article');
        await user.type(screen.getByPlaceholderText('Tulis ringkasan singkat artikel...'), 'Summary');

        await user.click(screen.getByText('Simpan Draft'));

        await waitFor(() => {
            expect(screen.getByText('Server error')).toBeInTheDocument();
        });
    });

    it('navigates back when clicking back button', async () => {
        render(<BlogEditor mode="create" />);
        const user = userEvent.setup();

        const backButton = screen.getByTitle('Kembali');
        await user.click(backButton);

        expect(mockPush).toHaveBeenCalledWith('/admin/blog');
    });

    it('renders editor content area', () => {
        render(<BlogEditor mode="create" />);
        expect(screen.getByTestId('editor-content')).toBeInTheDocument();
    });

    it('shows status badge in edit mode for published post', () => {
        render(
            <BlogEditor
                mode="edit"
                initialData={{
                    id: '1',
                    title: 'Published Post',
                    excerpt: 'excerpt',
                    content: '<p>content</p>',
                    category: 'News',
                    imageUrl: null,
                    status: 'PUBLISHED',
                }}
            />
        );

        expect(screen.getByText('Dipublikasikan')).toBeInTheDocument();
    });

    it('shows status badge in edit mode for draft post', () => {
        render(
            <BlogEditor
                mode="edit"
                initialData={{
                    id: '1',
                    title: 'Draft Post',
                    excerpt: 'excerpt',
                    content: '<p>content</p>',
                    category: 'News',
                    imageUrl: null,
                    status: 'DRAFT',
                }}
            />
        );

        expect(screen.getByText('Draft')).toBeInTheDocument();
    });

    it('shows character count for excerpt', () => {
        render(<BlogEditor mode="create" />);
        expect(screen.getByText('0/300 karakter')).toBeInTheDocument();
    });

    it('uses PUT method in edit mode', async () => {
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ id: '1', title: 'Updated', status: 'DRAFT' }),
        });

        render(
            <BlogEditor
                mode="edit"
                initialData={{
                    id: 'abc123',
                    title: 'Old Title',
                    excerpt: 'Old excerpt',
                    content: '<p>Old content</p>',
                    category: 'News',
                    imageUrl: null,
                    status: 'DRAFT',
                }}
            />
        );
        const user = userEvent.setup();

        await user.click(screen.getByText('Simpan Draft'));

        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith(
                '/api/admin/blog/abc123',
                expect.objectContaining({ method: 'PUT' })
            );
        });
    });
});
