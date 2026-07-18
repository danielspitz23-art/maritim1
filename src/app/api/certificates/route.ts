import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError, getSearchParams } from '@/lib/api-helpers';
import { certificateSchema } from '@/lib/validations';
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
        { certificateNumber: { contains: search, mode: 'insensitive' } },
        { type: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, certificates] = await Promise.all([
      prisma.certificate.count({ where }),
      prisma.certificate.findMany({
        where,
        include: { vessel: { select: { name: true } } },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return successResponse({
      data: certificates,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'RM', 'QHSE']);
    const body = await request.json();
    const parsed = certificateSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0]?.message || 'Données invalides');
    }

    const certificate = await prisma.certificate.create({
      data: {
        ...parsed.data,
        companyId: user.companyId!,
        issueDate: parsed.data.issueDate ? new Date(parsed.data.issueDate) : undefined,
        expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : undefined,
      },
    });

    logger.info('Certificate created', { certificateId: certificate.id, userId: user.id });

    return successResponse(certificate, 'Certificat ajouté', 201);
  } catch (error) {
    return handleApiError(error);
  }
}
