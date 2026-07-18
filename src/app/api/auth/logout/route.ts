import { destroySession } from '@/lib/auth';
import { successResponse } from '@/lib/api-helpers';

export async function POST() {
  await destroySession();
  return successResponse(null, 'Déconnexion réussie');
}
