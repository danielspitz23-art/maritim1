import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { operationSchema } from '@/lib/validations';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, limit, sortBy, sortOrder, search } = getSearchParams(request);

    const where: Record<string, unknown> = {};

    if (user.companyId) {
      where.companyId = user.companyId;
    }

    if (search) {
      where.OR = [
        { operationNumber: { contains: search, mode: 'insensitive' } },
        { productType: { contains: search, mode: 'insensitive' } },
        { nominationRef: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, operations] = await Promise.all([
      prisma.operation.count({ where }),
      prisma.operation.findMany({
        where,
        include: {
          client: { select: { id: true, name: true } },
          vessel: { select: { id: true, name: true } },
          createdBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: operations,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CMM', 'RM']);
    const body = await request.json();
    const parsed = operationSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0]?.message || 'Données invalides');
    }

    const data = parsed.data;
    const operationNumber = `OP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const operation = await prisma.operation.create({
      data: {
        companyId: user.companyId!,
        clientId: data.clientId,
        vesselId: data.vesselId,
        operationNumber,
        phase: 'DRAFT',
        productType: data.productType,
        quantityRequested: data.quantityRequested,
        unit: data.unit || 'MT',
        nominationRef: data.nominationRef,
        flashpoint: data.flashpoint || null,
        createdById: user.id,
      },
      include: {
        client: { select: { id: true, name: true } },
        vessel: { select: { id: true, name: true } },
      },
    });

    logger.info('Operation created', { operationId: operation.id, number: operationNumber, userId: user.id });

    return successResponse(operation, 'Opération créée avec succès', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
