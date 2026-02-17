import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock prisma
const mockFindMany = vi.fn();
const mockFindUnique = vi.fn();
const mockFindFirst = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockCount = vi.fn();

vi.mock('@/lib/prisma', () => ({
    default: {
        blogPost: {
            findMany: (...args: unknown[]) => mockFindMany(...args),
            findUnique: (...args: unknown[]) => mockFindUnique(...args),
            findFirst: (...args: unknown[]) => mockFindFirst(...args),
            create: (...args: unknown[]) => mockCreate(...args),
            update: (...args: unknown[]) => mockUpdate(...args),
            delete: (...args: unknown[]) => mockDelete(...args),
            count: (...args: unknown[]) => mockCount(...args),
        },
    },
}));

// Mock auth
const mockAuth = vi.fn();
vi.mock('@/lib/auth', () => ({
    auth: () => mockAuth(),
}));

// Mock slugify
vi.mock('slugify', () => ({
    default: (str: string) => str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
}));

// Mock NextRequest/NextResponse
class MockNextRequest {
    url: string;
    method: string;
    private body: unknown;
    constructor(url: string, init?: { method?: string; body?: string }) {
        this.url = url;
        this.method = init?.method || 'GET';
        this.body = init?.body ? JSON.parse(init.body) : null;
    }
    async json() {
        return this.body;
    }
}

vi.mock('next/server', () => ({
    NextRequest: MockNextRequest,
    NextResponse: {
        json: (data: unknown, init?: { status?: number }) => {
            return {
                status: init?.status || 200,
                json: async () => data,
            };
        },
    },
}));

// Import handlers after mocking
const { GET: listPosts, POST: createPost } = await import('@/app/api/admin/blog/route');

// Helper to create a request
function createRequest(url: string, init?: { method?: string; body?: string }) {
    return new MockNextRequest(url, init) as unknown as import('next/server').NextRequest;
}

describe('Blog API - List Posts (GET /api/admin/blog)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns 401 if not authenticated', async () => {
        mockAuth.mockResolvedValue(null);
        const req = createRequest('http://localhost:3000/api/admin/blog');
        const res = await listPosts(req);
        const data = await res.json();
        expect(res.status).toBe(401);
        expect(data.error).toBe('Unauthorized');
    });

    it('returns posts list with pagination', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        const mockPosts = [
            { id: '1', title: 'Test Post', slug: 'test-post', status: 'PUBLISHED', author: { id: '1', name: 'Admin', email: 'a@b.com' } },
        ];
        mockFindMany.mockResolvedValue(mockPosts);
        mockCount.mockResolvedValue(1);

        const req = createRequest('http://localhost:3000/api/admin/blog');
        const res = await listPosts(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.posts).toEqual(mockPosts);
        expect(data.pagination.total).toBe(1);
    });

    it('applies search filter', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindMany.mockResolvedValue([]);
        mockCount.mockResolvedValue(0);

        const req = createRequest('http://localhost:3000/api/admin/blog?search=test');
        await listPosts(req);

        expect(mockFindMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    OR: expect.arrayContaining([
                        expect.objectContaining({ title: { contains: 'test', mode: 'insensitive' } }),
                    ]),
                }),
            })
        );
    });

    it('applies category filter', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindMany.mockResolvedValue([]);
        mockCount.mockResolvedValue(0);

        const req = createRequest('http://localhost:3000/api/admin/blog?category=News');
        await listPosts(req);

        expect(mockFindMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({ category: 'News' }),
            })
        );
    });

    it('applies status filter', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindMany.mockResolvedValue([]);
        mockCount.mockResolvedValue(0);

        const req = createRequest('http://localhost:3000/api/admin/blog?status=DRAFT');
        await listPosts(req);

        expect(mockFindMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({ status: 'DRAFT' }),
            })
        );
    });
});

describe('Blog API - Create Post (POST /api/admin/blog)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns 401 if not authenticated', async () => {
        mockAuth.mockResolvedValue(null);
        const req = createRequest('http://localhost:3000/api/admin/blog', {
            method: 'POST',
            body: JSON.stringify({ title: 'Test' }),
        });
        const res = await createPost(req);
        expect(res.status).toBe(401);
    });

    it('returns 400 if required fields are missing', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        const req = createRequest('http://localhost:3000/api/admin/blog', {
            method: 'POST',
            body: JSON.stringify({ title: 'Test' }), // missing excerpt, content, category
        });
        const res = await createPost(req);
        const data = await res.json();
        expect(res.status).toBe(400);
        expect(data.error).toContain('required');
    });

    it('creates a new blog post with DRAFT status', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindUnique.mockResolvedValue(null); // no existing slug
        const mockPost = {
            id: '1',
            title: 'Test Post',
            slug: 'test-post',
            status: 'DRAFT',
            author: { id: '1', name: 'Admin', email: 'a@b.com' },
        };
        mockCreate.mockResolvedValue(mockPost);

        const req = createRequest('http://localhost:3000/api/admin/blog', {
            method: 'POST',
            body: JSON.stringify({
                title: 'Test Post',
                excerpt: 'Test excerpt',
                content: '<p>Test content</p>',
                category: 'News',
            }),
        });

        const res = await createPost(req);
        const data = await res.json();

        expect(res.status).toBe(201);
        expect(data.title).toBe('Test Post');
        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    title: 'Test Post',
                    status: 'DRAFT',
                    publishedAt: null,
                }),
            })
        );
    });

    it('creates a new blog post with PUBLISHED status', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindUnique.mockResolvedValue(null);
        mockCreate.mockResolvedValue({
            id: '1',
            title: 'Published Post',
            status: 'PUBLISHED',
        });

        const req = createRequest('http://localhost:3000/api/admin/blog', {
            method: 'POST',
            body: JSON.stringify({
                title: 'Published Post',
                excerpt: 'Test excerpt',
                content: '<p>Published content</p>',
                category: 'News',
                status: 'PUBLISHED',
            }),
        });

        const res = await createPost(req);
        expect(res.status).toBe(201);
        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: 'PUBLISHED',
                    publishedAt: expect.any(Date),
                }),
            })
        );
    });

    it('generates unique slug when duplicate exists', async () => {
        mockAuth.mockResolvedValue({ user: { id: '1', name: 'Admin' } });
        mockFindUnique.mockResolvedValue({ id: 'existing', slug: 'test-post' }); // slug exists
        mockCreate.mockResolvedValue({ id: '1', title: 'Test Post' });

        const req = createRequest('http://localhost:3000/api/admin/blog', {
            method: 'POST',
            body: JSON.stringify({
                title: 'Test Post',
                excerpt: 'Test excerpt',
                content: '<p>Content</p>',
                category: 'News',
            }),
        });

        await createPost(req);

        // Slug should have timestamp appended
        expect(mockCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    slug: expect.stringMatching(/^test-post-\d+$/),
                }),
            })
        );
    });
});
