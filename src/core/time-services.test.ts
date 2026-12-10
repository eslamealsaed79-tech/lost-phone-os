import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { advanceVirtualTime, exportSave, importSave, useDevice } from './device';
import { cancelCalendarEvent, deleteAlarm, deleteCalendarEvent, dismissClockAlert, getClockState, initializeTimeServices, lapStopwatch, localDateTime, localDateTimeToISO, nextAlarmAt, pauseTimer, resetTimer, saveAlarm, saveCalendarEvent, snoozeClockAlert, startTimer, stopwatchElapsed, timerRemaining, toggleStopwatch, validClockState } from './time-services';

let stop: () => void;
beforeEach(() => { localStorage.clear(); useDevice.getState().reset(); stop = initializeTimeServices(); });
afterEach(() => stop());
const advance = (ms: number) => advanceVirtualTime(new Date(Date.parse(useDevice.getState().now) + ms).toISOString());

describe('one scheduler for timers and clocks', () => {
  it('fires a countdown once without Clock mounted, including a large background time jump', () => {
    useDevice.getState().openApp('messages'); expect(startTimer(3)).toBe(true); advance(25_000);
    expect(getClockState().timer.status).toBe('complete');
    expect(getClockState().alerts.filter(alert => alert.kind === 'timer')).toHaveLength(1);
    expect(useDevice.getState().notifications.filter(notification => notification.appId === 'clock')).toHaveLength(1);
    const fired = useDevice.getState().journal.filter(entry => entry.type === 'TIMER_DUE');
    expect(fired).toHaveLength(1);
    advanceVirtualTime(new Date(Date.parse(useDevice.getState().now) - 25_000).toISOString()); advance(30_000);
    expect(useDevice.getState().journal.filter(entry => entry.type === 'TIMER_DUE')).toHaveLength(1);
  });

  it('pauses by deadline, resumes only remaining duration and reset cancels old jobs', () => {
    startTimer(10); advance(3500); expect(pauseTimer()).toBe(true);
    expect(getClockState().timer.remainingMs).toBe(6500); advance(20_000);
    expect(getClockState().alerts).toHaveLength(0);
    expect(startTimer()).toBe(true); advance(6000);
    expect(timerRemaining(getClockState().timer, useDevice.getState().now)).toBe(500);
    resetTimer(); advance(1000);
    expect(getClockState().timer.status).toBe('idle');
    expect(getClockState().alerts).toHaveLength(0);
  });

  it('preserves a pending deadline through validated export/import but resets cancel its generation', () => {
    startTimer(5); advance(1500); const saved = exportSave();
    expect(importSave(saved)).toBe(true); advance(3500);
    expect(getClockState().alerts.filter(alert => alert.kind === 'timer')).toHaveLength(1);
    startTimer(8); useDevice.getState().reset(); advance(10_000);
    expect(getClockState().alerts).toHaveLength(0);
  });

  it('anchors stopwatch, laps and pause to shared virtual instants instead of a component interval', () => {
    toggleStopwatch(); advance(4300); lapStopwatch(); advance(1700); toggleStopwatch();
    expect(getClockState().stopwatch.laps).toEqual([4300]);
    expect(stopwatchElapsed(getClockState().stopwatch, useDevice.getState().now)).toBe(6000);
    advance(60_000); expect(stopwatchElapsed(getClockState().stopwatch, useDevice.getState().now)).toBe(6000);
    toggleStopwatch(); advance(2500);
    expect(stopwatchElapsed(getClockState().stopwatch, useDevice.getState().now)).toBe(8500);
  });

  it('migrates baseline clock data once and rejects malformed runtime values', () => {
    stop(); useDevice.getState().setAppValue('clock', 'runtime', undefined);
    useDevice.getState().setAppValue('clock', 'timer', { remaining: 12, total: 60, running: true, complete: false });
    useDevice.getState().setAppValue('clock', 'stopwatch', { seconds: 44, running: true });
    stop = initializeTimeServices();
    expect(getClockState().timer.remainingMs).toBe(12_000);
    expect(getClockState().stopwatch.elapsedMs).toBe(44_000);
    expect(validClockState({ ...getClockState(), timer: { deadline: 'bad' } })).toBe(false);
  });
});

describe('IANA dates and alarms', () => {
  it('converts Cairo before/after DST and rejects the nonexistent spring hour', () => {
    expect(localDateTimeToISO('2025-04-16T10:42', 'Africa/Cairo')).toBe('2025-04-16T08:42:00.000Z');
    expect(localDateTimeToISO('2025-04-26T10:42', 'Africa/Cairo')).toBe('2025-04-26T07:42:00.000Z');
    expect(localDateTimeToISO('2025-04-25T00:30', 'Africa/Cairo')).toBeNull();
    expect(localDateTimeToISO('2025-02-30T10:00', 'Africa/Cairo')).toBeNull();
    expect(localDateTime('2025-04-26T07:42:00Z', 'Africa/Cairo')).toBe('2025-04-26T10:42');
  });

  it('schedules a daily local time past the current instant, skipping a DST gap safely', () => {
    expect(nextAlarmAt('00:30', '2025-04-24T21:45:00Z', 'Africa/Cairo')).toBe('2025-04-25T21:30:00.000Z');
    expect(nextAlarmAt('27:00', useDevice.getState().now, 'Africa/Cairo')).toBeNull();
  });

  it('fires one-shot alarms away from Clock and snoozes/dismisses each occurrence only once', () => {
    const id = saveAlarm({ time: '10:43', label: 'Tea', repeat: 'once' })!;
    advance(60_000);
    const alert = getClockState().alerts.find(item => item.sourceId === id)!;
    expect(alert).toBeTruthy();
    expect(getClockState().alarms.find(alarm => alarm.id === id)?.enabled).toBe(false);
    expect(snoozeClockAlert(alert.id)).toBe(true);
    advance(300_000);
    const snoozed = getClockState().alerts.at(-1)!;
    expect(snoozed.id).not.toBe(alert.id);
    expect(dismissClockAlert(snoozed.id)).toBe(true);
    expect(dismissClockAlert(snoozed.id)).toBe(false);
    expect(snoozeClockAlert(snoozed.id)).toBe(false);
  });

  it('deduplicates daily alarm snooze and cancels queued jobs when deleted', () => {
    const id = saveAlarm({ time: '10:43', label: 'Break', repeat: 'daily' })!; advance(60_000);
    const alert = getClockState().alerts.find(item => item.sourceId === id)!;
    expect(snoozeClockAlert(alert.id)).toBe(true);
    expect(snoozeClockAlert(alert.id)).toBe(false);
    advance(300_000);
    expect(getClockState().alerts.filter(item => item.sourceId === id)).toHaveLength(2);
    const final = getClockState().alerts.at(-1)!;
    expect(snoozeClockAlert(final.id)).toBe(false);
    expect(deleteAlarm(id)).toBe(true);
    advance(86_400_000);
    expect(getClockState().alerts.filter(item => item.sourceId === id)).toHaveLength(2);
  });
});

describe('calendar reminder reconciliation', () => {
  const event = () => ({ id: 'new-reminder', title: 'Project review', startsAt: new Date(Date.parse(useDevice.getState().now) + 600_000).toISOString(), endsAt: new Date(Date.parse(useDevice.getState().now) + 1_200_000).toISOString(), calendar: 'university' as const, color: '#297ee8', reminderMinutes: 5 });
  it('fires one persistent reminder with a correct event deep link while Calendar is unmounted', () => {
    expect(saveCalendarEvent(event())).toBe(true); useDevice.getState().openApp('messages'); advance(300_000);
    const notifications = useDevice.getState().notifications.filter(item => item.resourceId === 'new-reminder');
    expect(notifications).toHaveLength(1); expect(notifications[0].appId).toBe('calendar');
    advance(1000); expect(useDevice.getState().notifications.filter(item => item.resourceId === 'new-reminder')).toHaveLength(1);
  });
  it('cancels the old reminder on reschedule, cancellation and deletion', () => {
    const original = event(); saveCalendarEvent(original);
    saveCalendarEvent({ ...original, startsAt: new Date(Date.parse(original.startsAt) + 600_000).toISOString(), endsAt: new Date(Date.parse(original.endsAt) + 600_000).toISOString() });
    advance(300_000); expect(useDevice.getState().notifications.some(item => item.resourceId === original.id)).toBe(false);
    expect(useDevice.getState().content.calendarEvents.find(item => item.id === original.id)?.previousStartsAt).toBe(original.startsAt);
    cancelCalendarEvent(original.id); advance(600_000); expect(useDevice.getState().notifications.some(item => item.resourceId === original.id)).toBe(false);
    deleteCalendarEvent(original.id); expect(useDevice.getState().content.calendarEvents.some(item => item.id === original.id)).toBe(false);
  });
});
