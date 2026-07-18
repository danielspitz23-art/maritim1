import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError } from '@/lib/api-helpers';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const vessel = await prisma.vessel.findUnique({
      where: { id },
      include: {
        _count: { select: { operations: true, certificates: true, documents: true, maintenanceLogs: true } },
        certificates: { orderBy: { expiryDate: 'asc' } },
      },
    });

    if (!vessel) return errorResponse('Navire introuvable', 404);

    if (user.companyId && vessel.companyId !== user.companyId) {
      return errorResponse('Accès refusé', 403);
    }

    return successResponse(vessel);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER']);
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.vessel.findUnique({ where: { id } });
    if (!existing) return errorResponse('Navire introuvable', 404);
    if (user.companyId && existing.companyId !== user.companyId) return errorResponse('Accès refusé', 403);

    const vessel = await prisma.vessel.update({ where: { id }, data: body });
    return successResponse(vessel, 'Navire mis à jour');
  } catch (error) {
    return handleApiError(error);
  }
}
