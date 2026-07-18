import { NextResponse } from 'next/server';
import type { ApiResponse } from '@/types';

export function successResponse<T>(data: T, message?: string, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    { success: true, data, message },
    { status }
  );
}

export function errorResponse(error: string, status = 400): NextResponse<ApiResponse> {
  return NextResponse.json(
    { success: false, error },
    { status }
  );
}

export function handleApiError(error: unknown): NextResponse<ApiResponse> {
  if (error instanceof Error) {
    if (error.message === 'Unauthorized') {
      return errorResponse('Non authentifié', 401);
    }
    if (error.message === 'Forbidden') {
      return errorResponse('Accès refusé', 403);
    }
    return errorResponse(error.message, 500);
  }
  return errorResponse('Erreur interne du serveur', 500);
}

export function getSearchParams(request: Request) {
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get('page') || '1', 10);
  const limit = parseInt(url.searchParams.get('limit') || '20', 10);
  const sortBy = url.searchParams.get('sortBy') || 'createdAt';
  const sortOrder = (url.searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';
  const search = url.searchParams.get('search') || '';

  return { page, limit, sortBy, sortOrder, search };
}
