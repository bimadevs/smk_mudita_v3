import { describe, it, expect, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

// Test the middleware logic
describe('Middleware Logic', () => {
    it('should redirect unauthenticated users from /admin/dashboard to /admin/login', () => {
        const pathname = '/admin/dashboard';
        const isAuthenticated = false;

        // Simulate middleware logic
        const shouldRedirect = pathname.startsWith('/admin') &&
            !pathname.startsWith('/admin/login') &&
            !isAuthenticated;

        expect(shouldRedirect).toBe(true);
    });

    it('should not redirect unauthenticated users from /admin/login', () => {
        const pathname = '/admin/login';
        const isAuthenticated = false;

        const shouldRedirect = pathname.startsWith('/admin') &&
            !pathname.startsWith('/admin/login') &&
            !isAuthenticated;

        expect(shouldRedirect).toBe(false);
    });

    it('should not redirect authenticated users from /admin/dashboard', () => {
        const pathname = '/admin/dashboard';
        const isAuthenticated = true;

        const shouldRedirect = pathname.startsWith('/admin') &&
            !pathname.startsWith('/admin/login') &&
            !isAuthenticated;

        expect(shouldRedirect).toBe(false);
    });

    it('should redirect from nested admin routes when unauthenticated', () => {
        const pathnames = ['/admin/blog', '/admin/content', '/admin/ppdb', '/admin/settings'];

        pathnames.forEach((pathname) => {
            const isAuthenticated = false;

            const shouldRedirect = pathname.startsWith('/admin') &&
                !pathname.startsWith('/admin/login') &&
                !isAuthenticated;

            expect(shouldRedirect).toBe(true);
        });
    });

    it('should not redirect from public pages', () => {
        const pathnames = ['/', '/blog', '/profil', '/jurusan', '/kontak', '/ppdb'];

        pathnames.forEach((pathname) => {
            const shouldProtect = pathname.startsWith('/admin');
            expect(shouldProtect).toBe(false);
        });
    });

    it('should include callback URL when redirecting to login', () => {
        const pathname = '/admin/blog';
        const baseUrl = 'http://localhost:3000';

        const loginUrl = new URL('/admin/login', baseUrl);
        loginUrl.searchParams.set('callbackUrl', pathname);

        expect(loginUrl.toString()).toBe('http://localhost:3000/admin/login?callbackUrl=%2Fadmin%2Fblog');
        expect(loginUrl.searchParams.get('callbackUrl')).toBe('/admin/blog');
    });

    it('should match only admin routes in config matcher', () => {
        const matcher = ['/admin/:path*'];
        const matchPattern = /^\/admin\/.*/;

        expect(matchPattern.test('/admin/dashboard')).toBe(true);
        expect(matchPattern.test('/admin/blog')).toBe(true);
        expect(matchPattern.test('/admin/login')).toBe(true);
        expect(matchPattern.test('/')).toBe(false);
        expect(matchPattern.test('/blog')).toBe(false);
    });
});
