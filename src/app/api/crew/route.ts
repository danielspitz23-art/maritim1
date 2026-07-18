import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { crewSchema } from '@/lib/validations';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, sortBy, sortOrder, search } = getSearchParams(request);

    const where: Record<string, unknown> = {};
    if (user.companyId) where.companyId = user.companyId;
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { position: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, crew] = await Promise.all([
      prisma.crew.count({ where }),
      prisma.crew.findMany({
        where,
        include: { user: { select: { email: true } } },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: crew,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'RM']);
    const body = await request.json();
    const parsed = crewSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0]?.message || 'Données invalides');
    }

    const crew = await prisma.crew.create({
      data: { ...parsed.data, companyId: user.companyId! },
    });

    logger.info('Crew created', { crewId: crew.id, name: `${crew.firstName} ${crew.lastName}`, userId: user.id });

    return successResponse(crew, 'Membre d\'équipage ajouté', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
