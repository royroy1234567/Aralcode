import { supabase } from '../lib/supabase';
import { isUuid } from './deckService';
import type { GameSessionResult } from '../types/learn';
import type { StudyDayActivity, StudySchedule } from '../types/study';

interface StudySessionRow {
  study_date: string;
  deck_title: string;
  cards_reviewed: number;
  cards_mastered: number;
  duration_seconds: number;
}

interface StudyScheduleRow {
  id: string;
  user_id: string;
  title: string;
  scheduled_date: string;
  scheduled_time: string;
  deck_id: string | null;
  status: 'upcoming' | 'completed';
  created_at: string;
}

export async function fetchUserStudyActivity(
  userId: string,
): Promise<{ activityByDate: Record<string, StudyDayActivity>; error: string | null }> {
  if (!supabase) return { activityByDate: {}, error: null };

  const { data, error } = await supabase
    .from('study_sessions')
    .select('study_date, deck_title, cards_reviewed, cards_mastered, duration_seconds')
    .eq('user_id', userId)
    .order('study_date', { ascending: false })
    .limit(500);

  if (error) {
    return { activityByDate: {}, error: error.message };
  }

  const byDate: Record<string, StudyDayActivity> = {};
  for (const row of (data ?? []) as StudySessionRow[]) {
    const key = row.study_date;
    const existing = byDate[key];
    const addedMins = Math.max(1, Math.round((row.duration_seconds ?? 0) / 60));
    const decksStudied = existing ? [...existing.decksStudied] : [];
    if (row.deck_title && !decksStudied.includes(row.deck_title)) {
      decksStudied.push(row.deck_title);
    }
    byDate[key] = {
      date: key,
      cardsReviewed: (existing?.cardsReviewed ?? 0) + row.cards_reviewed,
      cardsMastered: (existing?.cardsMastered ?? 0) + row.cards_mastered,
      decksStudied,
      durationMinutes: (existing?.durationMinutes ?? 0) + addedMins,
      sessionsCompleted: (existing?.sessionsCompleted ?? 0) + 1,
    };
  }

  return { activityByDate: byDate, error: null };
}

export async function recordStudySessionInSupabase(
  userId: string,
  result: GameSessionResult,
  sessionKey: string,
  studyDate: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };

  const { error } = await supabase.from('study_sessions').upsert(
    {
      user_id: userId,
      session_key: sessionKey,
      study_date: studyDate,
      deck_id: isUuid(result.deckId) ? result.deckId : null,
      deck_title: result.deckTitle,
      game_id: result.gameId,
      cards_reviewed: result.totalCount,
      cards_mastered: result.correctCount,
      accuracy: Math.round(result.accuracy),
      duration_seconds: Math.max(1, Math.round(result.durationSeconds)),
    },
    { onConflict: 'user_id,session_key', ignoreDuplicates: true },
  );

  return { error: error ? error.message : null };
}

function mapScheduleRow(row: StudyScheduleRow): StudySchedule {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    date: row.scheduled_date,
    time: row.scheduled_time,
    deckId: row.deck_id ?? '',
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function fetchUserSchedules(
  userId: string,
): Promise<{ schedules: StudySchedule[]; error: string | null }> {
  if (!supabase) return { schedules: [], error: null };

  const { data, error } = await supabase
    .from('study_schedules')
    .select('id, user_id, title, scheduled_date, scheduled_time, deck_id, status, created_at')
    .eq('user_id', userId)
    .order('scheduled_date', { ascending: true })
    .order('scheduled_time', { ascending: true });

  if (error) {
    return { schedules: [], error: error.message };
  }

  return {
    schedules: ((data ?? []) as StudyScheduleRow[]).map(mapScheduleRow),
    error: null,
  };
}

export async function saveScheduleInSupabase(
  userId: string,
  draft: { id?: string; title: string; date: string; time: string; deckId: string },
): Promise<{ schedule: StudySchedule | null; error: string | null }> {
  if (!supabase) return { schedule: null, error: null };

  const payload = {
    user_id: userId,
    title: draft.title.trim(),
    scheduled_date: draft.date,
    scheduled_time: draft.time,
    deck_id: isUuid(draft.deckId) ? draft.deckId : null,
  };

  if (draft.id && isUuid(draft.id)) {
    const { data, error } = await supabase
      .from('study_schedules')
      .update(payload)
      .eq('id', draft.id)
      .eq('user_id', userId)
      .select('id, user_id, title, scheduled_date, scheduled_time, deck_id, status, created_at')
      .single();

    if (error || !data) return { schedule: null, error: error?.message ?? 'Update failed.' };
    return { schedule: mapScheduleRow(data as StudyScheduleRow), error: null };
  }

  const { data, error } = await supabase
    .from('study_schedules')
    .insert({ ...payload, status: 'upcoming' })
    .select('id, user_id, title, scheduled_date, scheduled_time, deck_id, status, created_at')
    .single();

  if (error || !data) return { schedule: null, error: error?.message ?? 'Insert failed.' };
  return { schedule: mapScheduleRow(data as StudyScheduleRow), error: null };
}

export async function updateScheduleStatusInSupabase(
  userId: string,
  scheduleId: string,
  status: 'upcoming' | 'completed',
): Promise<{ error: string | null }> {
  if (!supabase || !isUuid(scheduleId)) return { error: null };

  const { error } = await supabase
    .from('study_schedules')
    .update({ status })
    .eq('id', scheduleId)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}

export async function deleteScheduleInSupabase(
  userId: string,
  scheduleId: string,
): Promise<{ error: string | null }> {
  if (!supabase || !isUuid(scheduleId)) return { error: null };

  const { error } = await supabase
    .from('study_schedules')
    .delete()
    .eq('id', scheduleId)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}
