import { getSession } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET() {
  try {
    const user = await getSession();

    if (!user) {
      return errorResponse('Non authentifié', 401);
    }

    return successResponse({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      companyId: user.companyId,
    });
  } catch {
    return errorResponse('Non authentifié', 401);
  }
}
