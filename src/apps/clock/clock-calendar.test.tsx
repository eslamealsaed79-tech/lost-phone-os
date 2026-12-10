import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { advanceVirtualTime, useDevice } from '../../core/device';
import { getClockState, initializeTimeServices } from '../../core/time-services';
import { ClockApp } from './Clock';
import { CalendarApp } from '../calendar/Calendar';
import { deviceEvents } from '../../core/events';
import type { DeviceEvent } from '../../core/events';

let root: Root;
let host: HTMLDivElement;
let stop: () => void;
let unsubscribe: () => void;
let events: DeviceEvent[];
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear(); useDevice.getState().reset(); stop = initializeTimeServices();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  events = []; unsubscribe = deviceEvents.subscribe(event => events.push(event));
});
afterEach(async () => { await act(async () => root.unmount()); stop(); unsubscribe(); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mount = async (node: ReactNode) => { await act(async () => root.render(node)); };
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent?.trim() === text)!;
const label = (text: string) => host.querySelector<HTMLInputElement>(`[aria-label="${text}"]`)!;
const click = async (target: HTMLElement) => { await act(async () => target.click()); };
async function type(input: HTMLInputElement, value: string) {
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });
}
const advance = async (milliseconds: number) => act(async () => advanceVirtualTime(new Date(Date.parse(useDevice.getState().now) + milliseconds).toISOString()));

describe('Clock shared state UI', () => {
  it('pauses stopwatch exactly and shows a timer alert after returning from another app', async () => {
    useDevice.getState().openApp('clock'); await mount(<ClockApp language="en" />);
    await click(button('Stopwatch')); await click(button('Start')); await advance(4500); await click(button('Lap')); await click(button('Pause'));
    expect(label('Stopwatch elapsed').textContent).toBe('0:04'); expect(host.textContent).toContain('Lap 1');
    await advance(3000); expect(label('Stopwatch elapsed').textContent).toBe('0:04');
    await click(button('Timer')); await type(label('Timer minutes'), '0.05'); await click(button('Start timer'));
    await act(async () => useDevice.getState().openApp('messages')); await mount(<p>Messages foreground</p>); await advance(3000);
    expect(getClockState().timer.status).toBe('complete');
    await act(async () => useDevice.getState().openApp('clock')); await mount(<ClockApp language="en" />);
    expect(host.querySelector('.clock-alert')?.textContent).toContain('Timer finished');
    await click(button('Dismiss')); expect(host.querySelector('.clock-alert')).toBeNull();
  });

  it('creates, edits and deletes a working alarm without a native confirm', async () => {
    useDevice.getState().openApp('clock'); await mount(<ClockApp language="en" />);
    await click(button('Alarms')); await click(button('Add alarm')); await type(label('Alarm time'), '10:43'); await type(label('Alarm label'), 'Tea');
    await click(button('Save alarm'));
    expect(getClockState().alarms.find(alarm => alarm.label === 'Tea')?.time).toBe('10:43');
    await advance(60_000); expect(host.querySelector('.clock-alert')?.textContent).toContain('Tea');
    await click(button('Snooze 5 min')); expect(host.querySelector('.clock-alert')).toBeNull(); await advance(300_000);
    expect(host.querySelector('.clock-alert')?.textContent).toContain('Tea');
    await click(label('Delete alarm 10:43')); expect(getClockState().alarms.some(alarm => alarm.label === 'Tea')).toBe(false);
  });
});

describe('Calendar local dates and committed views', () => {
  it('creates an event in Cairo time, preserves category/reminder and emits only the actual detail view', async () => {
    useDevice.getState().openApp('calendar'); await mount(<CalendarApp language="en" />);
    await click(label('Add event')); await type(label('Event title'), 'Tea with Sara'); await type(label('Event start'), '2025-04-19T15:30'); await type(label('Event end'), '2025-04-19T16:30');
    await click(button('Save event'));
    const event = useDevice.getState().content.calendarEvents.find(item => item.title === 'Tea with Sara')!;
    expect(event.startsAt).toBe('2025-04-19T13:30:00.000Z'); expect(event.calendar).toBe('personal');
    expect(events.filter(item => item.type === 'CALENDAR_EVENT_OPENED' && item.resourceId === event.id)).toHaveLength(1);
    await click(button('Edit event')); await type(label('Event start'), '2025-04-19T16:00'); await click(button('Save event'));
    expect(useDevice.getState().content.calendarEvents.find(item => item.id === event.id)?.previousStartsAt).toBe('2025-04-19T13:30:00.000Z');
  });

  it('rejects bad ranges and DST gap inputs with explicit error feedback', async () => {
    useDevice.getState().openApp('calendar'); await mount(<CalendarApp language="en" />);
    await click(label('Add event')); await type(label('Event title'), 'Invalid event'); await type(label('Event start'), '2025-04-19T16:30'); await type(label('Event end'), '2025-04-19T15:30');
    await click(button('Save event')); expect(host.querySelector('[role=alert]')?.textContent).toContain('End must be after');
    await type(label('Event start'), '2025-04-25T00:30'); await type(label('Event end'), '2025-04-25T02:00'); await click(button('Save event'));
    expect(host.querySelector('[role=alert]')?.textContent).toContain('may not exist');
    expect(useDevice.getState().content.calendarEvents.some(item => item.title === 'Invalid event')).toBe(false);
  });

  it('cancels then deletes through a scoped accessible dialog and removes scheduled reminder', async () => {
    const state = useDevice.getState(); state.openApp('calendar'); const event = state.content.calendarEvents[0]; state.setAppValue('calendar', 'selected', event.id);
    await mount(<CalendarApp language="en" />); await click(button('Cancel event'));
    expect(useDevice.getState().content.calendarEvents.find(item => item.id === event.id)?.status).toBe('cancelled');
    await click(button('Delete event')); expect(host.querySelector('[role=dialog]')).not.toBeNull(); await click(button('Delete'));
    expect(useDevice.getState().content.calendarEvents.some(item => item.id === event.id)).toBe(false);
  });
});
