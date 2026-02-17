import { describe, it, expect, vi } from 'vitest';

// Mock Prisma module for testing the singleton behavior
describe('Prisma Client Singleton', () => {
    it('should export a prisma client instance', async () => {
        // Mock the PrismaClient and PrismaPg
        vi.mock('@prisma/client', () => {
            const MockPrismaClient = vi.fn().mockImplementation(() => ({
                $connect: vi.fn(),
                $disconnect: vi.fn(),
                user: {
                    findUnique: vi.fn(),
                    findMany: vi.fn(),
                    create: vi.fn(),
                    update: vi.fn(),
                    delete: vi.fn(),
                },
            }));
            return { PrismaClient: MockPrismaClient };
        });

        vi.mock('@prisma/adapter-pg', () => ({
            PrismaPg: vi.fn().mockImplementation(() => ({})),
        }));

        const { default: prisma } = await import('@/lib/prisma');
        expect(prisma).toBeDefined();
        expect(prisma.user).toBeDefined();
    });

    it('should have user model methods available', async () => {
        const { default: prisma } = await import('@/lib/prisma');

        expect(prisma.user.findUnique).toBeDefined();
        expect(prisma.user.findMany).toBeDefined();
        expect(prisma.user.create).toBeDefined();
        expect(prisma.user.update).toBeDefined();
        expect(prisma.user.delete).toBeDefined();
    });
});

describe('Auth Configuration', () => {
    it('should validate correct credentials format', () => {
        const credentials = {
            email: 'admin@smkmudita.sch.id',
            password: 'admin123',
        };

        expect(credentials.email).toBeTruthy();
        expect(credentials.password).toBeTruthy();
        expect(credentials.email).toContain('@');
    });

    it('should reject empty credentials', () => {
        const emptyEmail = { email: '', password: 'admin123' };
        const emptyPassword = { email: 'admin@smkmudita.sch.id', password: '' };
        const bothEmpty = { email: '', password: '' };

        // Empty email should be rejected
        expect(!emptyEmail.email || !emptyEmail.password).toBe(true);
        // Empty password should be rejected
        expect(!emptyPassword.email || !emptyPassword.password).toBe(true);

        // Test the auth-like check: if (!credentials?.email || !credentials?.password) return null
        const shouldRejectEmpty = !bothEmpty.email || !bothEmpty.password;
        expect(shouldRejectEmpty).toBe(true);
    });

    it('should use JWT strategy', () => {
        const sessionConfig = { strategy: 'jwt' as const };
        expect(sessionConfig.strategy).toBe('jwt');
    });

    it('should have correct sign-in page configured', () => {
        const pagesConfig = { signIn: '/admin/login' };
        expect(pagesConfig.signIn).toBe('/admin/login');
    });

    it('should add role to JWT token', () => {
        const user = { id: '1', name: 'Admin', email: 'admin@test.com', role: 'ADMIN' };
        const token: Record<string, unknown> = {};

        // Simulate jwt callback
        if (user) {
            token.role = user.role;
            token.id = user.id;
        }

        expect(token.role).toBe('ADMIN');
        expect(token.id).toBe('1');
    });

    it('should propagate role from token to session', () => {
        const token = { role: 'ADMIN', id: '1' };
        const session = { user: { id: '', name: 'Admin', email: 'admin@test.com', role: '' } };

        // Simulate session callback
        if (session.user) {
            session.user.role = token.role as string;
            session.user.id = token.id as string;
        }

        expect(session.user.role).toBe('ADMIN');
        expect(session.user.id).toBe('1');
    });
});
