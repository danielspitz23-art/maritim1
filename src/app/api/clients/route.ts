import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { clientSchema } from '@/lib/validations';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, sortBy, sortOrder, search } = getSearchParams(request);

    const where: Record<string, unknown> = {};
    if (user.companyId) where.companyId = user.companyId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { registrationNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, clients] = await Promise.all([
      prisma.client.count({ where }),
      prisma.client.findMany({
        where,
        include: { _count: { select: { operations: true } } },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: clients,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CMM']);
    const body = await request.json();
    const parsed = clientSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0]?.message || 'Données invalides');
    }

    const client = await prisma.client.create({
      data: { ...parsed.data, companyId: user.companyId! },
    });

    logger.info('Client created', { clientId: client.id, name: client.name, userId: user.id });

    return successResponse(client, 'Client créé avec succès', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
