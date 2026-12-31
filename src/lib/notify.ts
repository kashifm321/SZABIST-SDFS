'use client';

import { toast } from 'sonner';

type Result = { success?: boolean; error?: string; count?: number; failed?: number };

export async function notify<T extends Result>(request: Promise<T>, message: string) {
  try {
    const result = await request;
    if (result.error || result.success === false) {
      toast.error(result.error || 'Could not save changes.');
    } else if (result.failed) {
      const summary = `${result.count || 0} enrolled, ${result.failed} failed.`;
      if (result.count) toast.warning(summary);
      else toast.error(summary);
    } else {
      toast.success(message);
    }
    return result;
  } catch {
    const error = 'Request failed. Check your connection and try again.';
    toast.error(error);
    return { success: false, error } as const;
  }
}
