import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, sortBy, sortOrder, search } = getSearchParams(request);

    const where: Record<string, unknown> = {};
    if (user.companyId) where.companyId = user.companyId;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { type: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, documents] = await Promise.all([
      prisma.document.count({ where }),
      prisma.document.findMany({
        where,
        include: { vessel: { select: { name: true } } },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: documents,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const document = await prisma.document.create({
      data: {
        title: body.title,
        type: body.type,
        description: body.description || null,
        vesselId: body.vesselId || null,
        companyId: user.companyId!,
        createdById: user.id,
      },
    });

    logger.info('Document created', { documentId: document.id, userId: user.id });

    return successResponse(document, 'Document créé', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
