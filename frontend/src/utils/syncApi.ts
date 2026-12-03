import { supabase } from '../lib/supabase';

/**
 * Grocery lists shared by code, through the `grocery-sync` Edge Function
 * (supabase/functions/grocery-sync). No account is needed: a household member
 * with the code can open the list. The app keeps its own copy in this browser
 * too, so the list still works in a shop with no signal.
 */

export interface SyncResult<T> {
  status: number;
  data: T | null;
}

async function call<T>(body: Record<string, unknown>): Promise<SyncResult<T>> {
  const { data, error } = await supabase.functions.invoke('grocery-sync', { body });
  if (error) {
    const status = (error as { context?: Response }).context?.status ?? 0;
    if (status === 0) throw error; // offline: the caller keeps the local copy
    return { status, data: null };
  }
  return { status: 200, data: data as T };
}

export function fetchList<T>(code: string): Promise<SyncResult<T>> {
  return call<T>({ action: 'get', code });
}

export function saveList<T>(code: string, list: Record<string, unknown>): Promise<SyncResult<T>> {
  return call<T>({ action: 'save', code, ...list });
}
