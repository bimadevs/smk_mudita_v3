import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

interface RouteParams {
    params: Promise<{ slug: string }>;
}

// GET /api/blog/[slug] — Public: Get single published blog post by slug
export async function GET(request: NextRequest, { params }: RouteParams) {
    const { slug } = await params;

    const post = await prisma.blogPost.findFirst({
        where: { slug, status: 'PUBLISHED' },
        include: { author: { select: { name: true } } },
    });

    if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Get related posts (same category, exclude current)
    const relatedPosts = await prisma.blogPost.findMany({
        where: {
            category: post.category,
            slug: { not: slug },
            status: 'PUBLISHED',
        },
        include: { author: { select: { name: true } } },
        orderBy: { publishedAt: 'desc' },
        take: 3,
    });

    return NextResponse.json({ post, relatedPosts });
}
