import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/blog — Public: List published blog posts
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';

    const where: Record<string, unknown> = {
        status: 'PUBLISHED',
    };

    if (search) {
        where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { excerpt: { contains: search, mode: 'insensitive' } },
        ];
    }

    if (category && category !== 'All') {
        where.category = category;
    }

    const posts = await prisma.blogPost.findMany({
        where,
        include: { author: { select: { name: true } } },
        orderBy: { publishedAt: 'desc' },
    });

    return NextResponse.json(posts);
}
