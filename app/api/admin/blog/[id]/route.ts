import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import slugify from 'slugify';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/admin/blog/[id] — Get single blog post
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const post = await prisma.blogPost.findUnique({
            where: { id },
            include: { author: { select: { id: true, name: true, email: true } } },
        });

        if (!post) {
            return NextResponse.json({ error: 'Post not found' }, { status: 404 });
        }

        return NextResponse.json(post);
    } catch (error) {
        console.error('[Blog API] Error fetching blog post:', error);
        return NextResponse.json(
            { error: 'Failed to fetch blog post' },
            { status: 500 }
        );
    }
}

// PUT /api/admin/blog/[id] — Update blog post
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const existing = await prisma.blogPost.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: 'Post not found' }, { status: 404 });
        }

        const body = await request.json();
        const { title, excerpt, content, category, imageUrl, status: postStatus } = body;

        if (!title || !excerpt || !content || !category) {
            return NextResponse.json(
                { error: 'Title, excerpt, content, and category are required' },
                { status: 400 }
            );
        }

        // Regenerate slug if title changed
        let slug = existing.slug;
        if (title !== existing.title) {
            slug = slugify(title, { lower: true, strict: true });
            const slugExists = await prisma.blogPost.findFirst({
                where: { slug, id: { not: id } },
            });
            if (slugExists) {
                slug = `${slug}-${Date.now()}`;
            }
        }

        // Set publishedAt when first published
        let publishedAt = existing.publishedAt;
        if (postStatus === 'PUBLISHED' && !existing.publishedAt) {
            publishedAt = new Date();
        }

        const post = await prisma.blogPost.update({
            where: { id },
            data: {
                title,
                slug,
                excerpt,
                content,
                category,
                imageUrl: imageUrl || null,
                status: postStatus === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
                publishedAt,
            },
            include: { author: { select: { id: true, name: true, email: true } } },
        });

        return NextResponse.json(post);
    } catch (error) {
        console.error('[Blog API] Error updating blog post:', error);
        return NextResponse.json(
            { error: 'Failed to update blog post' },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/blog/[id] — Delete blog post
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const existing = await prisma.blogPost.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: 'Post not found' }, { status: 404 });
        }

        await prisma.blogPost.delete({ where: { id } });

        return NextResponse.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('[Blog API] Error deleting blog post:', error);
        return NextResponse.json(
            { error: 'Failed to delete blog post' },
            { status: 500 }
        );
    }
}
