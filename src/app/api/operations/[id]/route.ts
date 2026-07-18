import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { successResponse, errorResponse, handleApiError } from '@/lib/api-helpers';
import { logger } from '@/lib/logging';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const operation = await prisma.operation.findUnique({
      where: { id },
      include: {
        client: true,
        vessel: true,
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        photos: true,
        checklists: true,
        incidents: true,
        claims: true,
        invoices: true,
        auditTrails: { orderBy: { performedAt: 'desc' } },
      },
    });

    if (!operation) {
      return errorResponse('Opération introuvable', 404);
    }

    if (user.companyId && operation.companyId !== user.companyId) {
      return errorResponse('Accès refusé', 403);
    }

    return successResponse(operation);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CMM', 'RM', 'OPR']);
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.operation.findUnique({ where: { id } });

    if (!existing) {
      return errorResponse('Opération introuvable', 404);
    }

    if (user.companyId && existing.companyId !== user.companyId) {
      return errorResponse('Accès refusé', 403);
    }

    const canTransition = isValidPhaseTransition(existing.phase, body.phase);
    if (body.phase && !canTransition && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      return errorResponse('Transition de phase invalide', 400);
    }

    const phaseTimestamp: Record<string, string> = {
      TECHNICAL_REVIEW: 'technicalReviewAt',
      GO_APPROVED: 'goApprovedAt',
      NOMINATION_RECEIVED: 'nominationReceivedAt',
      OPERATION_OPEN: 'operationOpenAt',
      PORT_COORDINATION: 'portCoordinationAt',
      CUSTOMS_CLEARANCE: 'customsClearanceAt',
      OPERATION_PLANNED: 'operationPlannedAt',
      LOADING_COMPLETED: 'loadingCompletedAt',
      PORT_ENTRY: 'portEntryAt',
      PRE_BUNKERING_APPROVED: 'preBunkeringApprovedAt',
      BUNKERING_IN_PROGRESS: 'bunkeringStartedAt',
      DELIVERED: 'deliveredAt',
      BDN_SIGNED: 'bdnSignedAt',
      OPERATION_CLOSED: 'operationClosedAt',
      INVOICED: 'invoicedAt',
      ARCHIVED: 'archivedAt',
    };

    const updateData: Record<string, unknown> = {
      ...body,
      updatedById: user.id,
    };

    if (body.phase && phaseTimestamp[body.phase]) {
      updateData[phaseTimestamp[body.phase]] = new Date();
      updateData.previousPhase = existing.phase;
    }

    const operation = await prisma.operation.update({
      where: { id },
      data: updateData,
      include: {
        client: { select: { id: true, name: true } },
        vessel: { select: { id: true, name: true } },
      },
    });

    if (body.phase) {
      await prisma.auditTrail.create({
        data: {
          operationId: id,
          action: 'PHASE_CHANGE',
          fromPhase: existing.phase,
          toPhase: body.phase,
          description: `Phase changée de ${existing.phase} à ${body.phase}`,
          performedBy: `${user.firstName} ${user.lastName}`,
          metadata: { changedBy: user.id },
        },
      });

      logger.info('Operation phase changed', {
        operationId: id,
        from: existing.phase,
        to: body.phase,
        userId: user.id,
      });
    }

    return successResponse(operation, 'Opération mise à jour');
  } catch (error) {
    return handleApiError(error);
  }
}

function isValidPhaseTransition(from: string, to: string): boolean {
  const phases = ['DRAFT', 'TECHNICAL_REVIEW', 'GO_APPROVED', 'NOMINATION_RECEIVED', 'OPERATION_OPEN', 'PORT_COORDINATION', 'CUSTOMS_CLEARANCE', 'OPERATION_PLANNED', 'LOADING_COMPLETED', 'PORT_ENTRY', 'PRE_BUNKERING_APPROVED', 'BUNKERING_IN_PROGRESS', 'DELIVERED', 'BDN_SIGNED', 'OPERATION_CLOSED', 'INVOICED', 'ARCHIVED'];

  const fromIndex = phases.indexOf(from);
  const toIndex = phases.indexOf(to);

  return toIndex === fromIndex + 1;
}
