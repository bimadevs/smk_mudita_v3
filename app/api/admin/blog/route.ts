import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import slugify from 'slugify';

// GET /api/admin/blog — List all blog posts
export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
        where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { excerpt: { contains: search, mode: 'insensitive' } },
        ];
    }

    if (category) {
        where.category = category;
    }

    if (status === 'DRAFT' || status === 'PUBLISHED') {
        where.status = status;
    }

    const [posts, total] = await Promise.all([
        prisma.blogPost.findMany({
            where,
            include: { author: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        }),
        prisma.blogPost.count({ where }),
    ]);

    return NextResponse.json({
        posts,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    });
}

// POST /api/admin/blog — Create a new blog post
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        console.log('[Blog API] POST session:', JSON.stringify(session?.user));

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user ID from session (may be in id or sub field)
        const userId = (session.user as Record<string, unknown>).id as string;
        if (!userId) {
            console.error('[Blog API] No user ID in session:', session.user);
            return NextResponse.json({ error: 'User ID not found in session' }, { status: 401 });
        }

        const body = await request.json();
        const { title, excerpt, content, category, imageUrl, status: postStatus } = body;

        if (!title || !excerpt || !content || !category) {
            return NextResponse.json(
                { error: 'Title, excerpt, content, and category are required' },
                { status: 400 }
            );
        }

        // Generate unique slug
        let slug = slugify(title, { lower: true, strict: true });
        const existing = await prisma.blogPost.findUnique({ where: { slug } });
        if (existing) {
            slug = `${slug}-${Date.now()}`;
        }

        const publishedAt = postStatus === 'PUBLISHED' ? new Date() : null;

        const post = await prisma.blogPost.create({
            data: {
                title,
                slug,
                excerpt,
                content,
                category,
                imageUrl: imageUrl || null,
                status: postStatus === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
                authorId: userId,
                publishedAt,
            },
            include: { author: { select: { id: true, name: true, email: true } } },
        });

        return NextResponse.json(post, { status: 201 });
    } catch (error) {
        console.error('[Blog API] Error creating blog post:', error);
        return NextResponse.json(
            { error: 'Failed to create blog post' },
            { status: 500 }
        );
    }
}
