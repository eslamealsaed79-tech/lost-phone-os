/** Jobs contain serializable data, never captured UI closures. */
export interface ScheduledJob {
  jobId: string;
  sessionId: string;
  packageId: string;
  epoch: number;
  dueVirtualAt: string;
  sequence: number;
  kind: string;
  payload: Record<string, unknown>;
  state: 'queued' | 'running' | 'completed' | 'canceled';
  idempotencyKey: string;
}
export interface JobInput {
  jobId?: string;
  sessionId?: string;
  packageId?: string;
  epoch?: number;
  dueVirtualAt: string;
  kind: string;
  payload?: Record<string, unknown>;
  idempotencyKey?: string;
}
export function validJob(value: unknown): value is ScheduledJob {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const j = value as ScheduledJob;
  return [j.jobId, j.sessionId, j.packageId, j.kind, j.idempotencyKey].every(s => typeof s === 'string' && s.length > 0)
    && Number.isInteger(j.epoch) && j.epoch >= 0 && Number.isInteger(j.sequence) && j.sequence >= 0
    && Number.isFinite(Date.parse(j.dueVirtualAt)) && ['queued', 'running', 'completed', 'canceled'].includes(j.state)
    && !!j.payload && typeof j.payload === 'object' && !Array.isArray(j.payload);
}
export function dueJobs(jobs: ScheduledJob[], now: string, sessionId: string, packageId: string, epoch: number): ScheduledJob[] {
  return jobs.filter(j => j.state === 'queued' && j.sessionId === sessionId && j.packageId === packageId && j.epoch === epoch && Date.parse(j.dueVirtualAt) <= Date.parse(now))
    .sort((a, b) => Date.parse(a.dueVirtualAt) - Date.parse(b.dueVirtualAt) || a.sequence - b.sequence);
}
