import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, handleApiError } from '@/lib/api-helpers';
import { OperationPhase } from '@prisma/client';

export async function GET() {
  try {
    const user = await requireAuth();

    const where = user.companyId ? { companyId: user.companyId } : {};

    const [
      total,
      activeCount,
      incidentsCount,
      pendingApprovals,
      certificatesExpiring,
      monthlyVolume,
      monthlyRevenue,
    ] = await Promise.all([
      prisma.operation.count({ where }),
      prisma.operation.count({
        where: {
          ...where,
          phase: { in: ['OPERATION_OPEN', 'PORT_COORDINATION', 'CUSTOMS_CLEARANCE', 'OPERATION_PLANNED', 'LOADING_COMPLETED', 'PORT_ENTRY', 'PRE_BUNKERING_APPROVED', 'BUNKERING_IN_PROGRESS'] as OperationPhase[] },
        },
      }),
      prisma.incident.count({
        where: {
          operation: where,
          isClosed: false,
        },
      }),
      prisma.operation.count({
        where: {
          ...where,
          phase: 'TECHNICAL_REVIEW',
        },
      }),
      prisma.certificate.count({
        where: {
          companyId: user.companyId || undefined,
          expiryDate: {
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            gte: new Date(),
          },
        },
      }),
      prisma.operation.aggregate({
        where: {
          ...where,
          phase: { in: ['DELIVERED', 'BDN_SIGNED', 'OPERATION_CLOSED', 'INVOICED', 'ARCHIVED'] as OperationPhase[] },
          deliveredAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
        _sum: { quantityDelivered: true },
      }),
      prisma.operation.aggregate({
        where: {
          ...where,
          invoicedAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
        _sum: { totalAmount: true },
      }),
    ]);

    return successResponse({
      activeOperations: activeCount,
      pendingApprovals,
      certificatesExpiring,
      openIncidents: incidentsCount,
      monthlyVolume: Number(monthlyVolume._sum.quantityDelivered || 0),
      monthlyRevenue: Number(monthlyRevenue._sum.totalAmount || 0),
      vesselUtilization: 0,
      crewOnDuty: 0,
      totalOperations: total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
