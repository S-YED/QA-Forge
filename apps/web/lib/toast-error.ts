import { toast } from 'sonner';
import { DEMO_READ_ONLY_MESSAGE } from '@qaforge/shared-types';
import { UNREACHABLE } from '@/lib/api/client';

/**
 * Show a failed action to the user with the server's reason; never swallow an error silently.
 * U4: with the server unreachable a page's several loads all fail at once; they share one notice instead of a pile.
 * The demo's refused writes (Duplicate, Move, Delete, ...) are not failures: they get the notice every demo button gives.
 */
export function toastError(title: string, err: unknown) {
  const description = err instanceof Error ? err.message : 'Please try again.';
  if (description === DEMO_READ_ONLY_MESSAGE) {
    toast.info('Demo is read-only', { description: 'Sign up for a free account to create and modify data.', id: 'demo-read-only' });
    return;
  }
  toast.error(title, { description, ...(description === UNREACHABLE && { id: 'server-unreachable' }) });
}
