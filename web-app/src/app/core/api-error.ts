import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof HttpErrorResponse) {
    const message = (error.error as { message?: string } | null)?.message;
    if (message) return message;
    if (error.status === 0) return 'Cannot reach the server. Check your connection and try again.';
    return error.message || fallback;
  }
  return fallback;
}
