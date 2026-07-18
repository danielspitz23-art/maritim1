import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { vesselSchema } from '@/lib/validations';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, sortBy, sortOrder, search } = getSearchParams(request);

    const where: Record<string, unknown> = {};
    if (user.companyId) {
      where.companyId = user.companyId;
    }
    if (user.role === 'CLIENT' || user.role === 'CREW') {
      where.companyId = user.companyId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { imoNumber: { contains: search, mode: 'insensitive' } },
        { mmsi: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, vessels] = await Promise.all([
      prisma.vessel.count({ where }),
      prisma.vessel.findMany({
        where,
        include: {
          _count: { select: { operations: true, certificates: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: vessels,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER']);
    const body = await request.json();
    const parsed = vesselSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0]?.message || 'Données invalides');
    }

    const vessel = await prisma.vessel.create({
      data: {
        ...parsed.data,
        companyId: user.companyId!,
      },
    });

    logger.info('Vessel created', { vesselId: vessel.id, name: vessel.name, userId: user.id });

    return successResponse(vessel, 'Navire créé avec succès', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
