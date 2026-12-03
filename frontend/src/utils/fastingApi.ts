import { supabase } from '../lib/supabase';
import { FastingSession, FastingState, FastingTotals, UserProfile } from '../types';

/**
 * The Fasting Journey on Supabase.
 *
 * Fasting history is health information. The database's row level security
 * lets each member see and change only their own rows - not other members,
 * not even moderators - and it enforces the rest of the rules too: one fast
 * at a time, targets of 4 to 16 hours, and a backdated start of at most 48
 * hours (supabase/migrations/). The checks below only keep the requests tidy.
 *
 * The functions keep the names and shapes FastingJourney already used.
 */

const MIN_TARGET_HOURS = 4;
const MAX_TARGET_HOURS = 16;
const SIGN_IN_FIRST = 'Create a free account or sign in to do that.';
const EMPTY_TOTALS: FastingTotals = { sessionCount: 0, goalCount: 0, totalHours: 0, longestHours: 0 };

interface Row {
  id: string;
  schedule_id: string;
  target_hours: number | string;
  started_at: string;
  ended_at: string | null;
  note: string;
}

const COLUMNS = 'id, schedule_id, target_hours, started_at, ended_at, note';

function toSession(row: Row, now = Date.now()): FastingSession {
  const startedAt = Date.parse(row.started_at);
  const endedAt = row.ended_at ? Date.parse(row.ended_at) : null;
  const targetHours = Number(row.target_hours);
  const durationMs = Math.max(0, (endedAt ?? now) - startedAt);
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    targetHours,
    startedAt,
    endedAt,
    note: row.note || '',
    durationMs,
    reachedGoal: endedAt !== null && durationMs >= targetHours * 3600000,
  };
}

function readable(error: { code?: string; message?: string } | null, fallback: string): Error {
  if (!error) return new Error(fallback);
  if (error.code === '42501') return new Error(SIGN_IN_FIRST);
  if (/fetch|network/i.test(error.message || '')) {
    return new Error('Could not reach the server. Please check your connection.');
  }
  return new Error(fallback);
}

async function viewerId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error(SIGN_IN_FIRST);
  return id;
}

function clampTarget(value: number): number {
  const hours = Number(value);
  if (!Number.isFinite(hours)) return MAX_TARGET_HOURS;
  // Quarter-hour steps, 4 to 16 hours (the database enforces the same range).
  return Math.min(MAX_TARGET_HOURS, Math.max(MIN_TARGET_HOURS, Math.round(hours * 4) / 4));
}

function cleanScheduleId(value: string): string {
  return String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 32) || 'custom';
}

async function activeFast(): Promise<FastingSession | null> {
  const { data, error } = await supabase.from('fasting_sessions').select(COLUMNS).is('ended_at', null).maybeSingle();
  if (error) throw readable(error, 'Could not load your fasting history.');
  return data ? toSession(data as Row) : null;
}

export async function fetchFastingState(_user: UserProfile): Promise<FastingState> {
  await viewerId();
  const [active, history, totals, prefs] = await Promise.all([
    activeFast(),
    // Finished fasts, newest first: enough for the 14-day bars and a couple of months of history.
    supabase.from('fasting_sessions').select(COLUMNS).not('ended_at', 'is', null).order('started_at', { ascending: false }).limit(90),
    supabase.rpc('fasting_totals'),
    supabase.from('fasting_prefs').select('schedule_id, target_hours').maybeSingle(),
  ]);
  const err = history.error || totals.error || prefs.error;
  if (err) throw readable(err, 'Could not load your fasting history.');
  const now = Date.now();
  const t = (totals.data || EMPTY_TOTALS) as FastingTotals;
  return {
    active,
    sessions: ((history.data || []) as Row[]).map((r) => toSession(r, now)),
    totals: {
      sessionCount: Number(t.sessionCount) || 0,
      goalCount: Number(t.goalCount) || 0,
      totalHours: Number(t.totalHours) || 0,
      longestHours: Number(t.longestHours) || 0,
    },
    lastSchedule: prefs.data
      ? { scheduleId: prefs.data.schedule_id, targetHours: Number(prefs.data.target_hours) }
      : null,
  };
}

export async function startFast(
  _user: UserProfile,
  scheduleId: string,
  targetHours: number,
  startedAt?: number,
): Promise<FastingSession> {
  const userId = await viewerId();
  const schedule = cleanScheduleId(scheduleId);
  const target = clampTarget(targetHours);
  const insert: Record<string, unknown> = { schedule_id: schedule, target_hours: target };
  // The database clamps a backdated start to the last 48 hours and never later than now.
  if (startedAt && Number.isFinite(startedAt)) insert.started_at = new Date(startedAt).toISOString();

  const { data, error } = await supabase.from('fasting_sessions').insert(insert).select(COLUMNS).single();
  if (error) {
    // A fast is already running (one at a time): show that one rather than an error.
    if (error.code === '23505') {
      const running = await activeFast();
      if (running) return running;
    }
    throw readable(error, 'Could not start the fast.');
  }

  // Remember the chosen schedule for next time.
  await supabase
    .from('fasting_prefs')
    .upsert({ user_id: userId, schedule_id: schedule, target_hours: target, updated_at: new Date().toISOString() });

  return toSession(data as Row);
}

export async function stopFast(_user: UserProfile, note?: string): Promise<FastingSession | null> {
  await viewerId();
  const { data, error } = await supabase
    .from('fasting_sessions')
    .update({ ended_at: new Date().toISOString(), note: String(note || '').trim().slice(0, 300) })
    .is('ended_at', null)
    .select(COLUMNS)
    .maybeSingle();
  if (error) throw readable(error, 'Could not end the fast.');
  if (!data) throw new Error('No fast is running.');
  return toSession(data as Row);
}

/** Drops the running fast without recording it - for a start that was a mistake. */
export async function discardFast(_user: UserProfile): Promise<void> {
  await viewerId();
  const { data, error } = await supabase.from('fasting_sessions').delete().is('ended_at', null).select('id');
  if (error) throw readable(error, 'Could not discard the fast.');
  if (!data || data.length === 0) throw new Error('No fast is running.');
}

export async function deleteFastingSession(_user: UserProfile, sessionId: string): Promise<void> {
  await viewerId();
  const { data, error } = await supabase.from('fasting_sessions').delete().eq('id', sessionId).select('id');
  if (error) throw readable(error, 'Could not delete that record.');
  if (!data || data.length === 0) throw new Error('That record is not yours to delete.');
}
