import { describe, expect, it } from 'vitest';
import { demoContent } from './demo-phone';
import { validateContentPackage } from './types';
import { buildChronology, enhanceDemoContent } from './phase-1-5-fixture';

const content = enhanceDemoContent(demoContent);

describe('authored Phase1.5 representative phone', () => {
  it('remains a valid backward-compatible phone without mutating the baseline', () => {
    expect(validateContentPackage(content)).toEqual({ valid: true, errors: [] });
    expect(demoContent.messages[0].text).not.toBe(content.messages[0].text);
    expect(demoContent.photos).toHaveLength(24);
    expect(demoContent.conversations).toHaveLength(10);
  });

  it('authors explicit uneven dialogue and separate messaging channels', () => {
    expect(content.messages.length).toBeGreaterThanOrEqual(100);
    expect(content.messages.length).toBeLessThanOrEqual(150);
    expect(content.conversations).toHaveLength(13);
    expect(content.conversations.filter(c => c.channel === 'midan')).toHaveLength(2);
    expect(content.conversations.find(c => c.id === 'conv-project-group')?.participantIds).toEqual(['maya', 'omar', 'salma', 'mariam']);
    expect(new Set(content.conversations.map(c => c.messageIds.length)).size).toBeGreaterThan(5);
    const sara = content.messages.filter(m => m.conversationId === 'conv-sara');
    expect(sara[0].senderId).toBe(sara[1].senderId);
    expect(new Set(sara.slice(1).map((m, i) => Date.parse(m.createdAt) - Date.parse(sara[i].createdAt))).size).toBeGreaterThan(7);
    expect(content.messages.filter(m => m.conversationId === 'conv-kareem').some(m => m.text?.includes('footer'))).toBe(true);
    expect(content.conversations.every(c => !c.predefinedReplies)).toBe(true);
  });

  it('derives exact unread state only from incoming unread messages', () => {
    for (const thread of content.conversations) {
      const incomingUnread = content.messages.filter(m => m.conversationId === thread.id && m.senderId !== content.owner.id && m.status !== 'read');
      expect(thread.unreadCount).toBe(incomingUnread.length);
    }
    expect(content.messages.every(m => Date.parse(m.createdAt) <= Date.parse(content.system.startedAt))).toBe(true);
  });

  it('links sender, reply, attachment and channel IDs without cross-thread confusion', () => {
    for (const m of content.messages) {
      const thread=content.conversations.find(t=>t.id===m.conversationId)!;
      expect(thread.participantIds).toContain(m.senderId);
      if(m.replyToId)expect(content.messages.find(parent=>parent.id===m.replyToId)?.conversationId).toBe(m.conversationId);
      for(const a of m.attachments??[]){
        if(a.fileId)expect(content.files.some(f=>f.id===a.fileId)).toBe(true);
        if(a.photoId)expect(content.photos.some(p=>p.id===a.photoId)).toBe(true);
      }
    }
    expect(content.messages.find(m=>m.id==='conv-sara-msg-16')?.attachments?.[0].photoId).toBe('photo-receipt');
  });

  it('aligns cafe receipt, past visit, reservation and future calendar plan', () => {
    const visit=content.mapVisits!.find(v=>v.placeId==='place-1')!;
    const receipt=content.photos.find(p=>p.id==='photo-receipt')!;
    expect(Date.parse(receipt.capturedAt)).toBeGreaterThan(Date.parse(visit.arrivedAt));
    expect(Date.parse(receipt.capturedAt)).toBeLessThan(Date.parse(visit.departedAt));
    const appointment=content.calendarEvents.find(e=>e.id==='event-2')!;
    expect(appointment.placeId).toBe('place-1');
    expect(appointment.startsAt).toBe('2025-04-19T15:30:00+02:00');
    expect(content.emails.find(e=>e.id==='email-5')?.body).toContain('B&B-0419');
    expect(content.notes.find(n=>n.id==='note-5')?.body).toContain('B&B-0419');
    expect(content.browserPages.find(p=>p.id==='page-coffee-booking')?.body).toContain('Saved reservation');
    expect(content.files.find(f=>f.id==='file-receipt')?.modifiedAt).toBe(receipt.capturedAt);
    expect(content.files.find(f=>f.id==='file-receipt')?.previewPages).toContain('assets/phase-1-5/cafe-receipt-enhanced-page.png');
    expect(content.files.find(f=>f.id==='file-receipt')?.src).toBe('assets/phase-1-5/cafe-receipt-enhanced.pdf');
  });

  it('aligns group, notice, mail and calendar for B204 at11:00 on17 April', () => {
    const event=content.calendarEvents.find(e=>e.id==='event-1')!;
    expect(event.startsAt).toBe('2025-04-17T11:00:00+02:00');
    expect(event.location).toContain('B204');
    expect(event.reminderMinutes).toBe(30);
    expect(content.emails.find(e=>e.id==='email-1')?.body).toContain('B204');
    expect(content.messages.find(m=>m.id==='conv-project-group-msg-6')?.text).toContain('B204');
    expect(content.browserPages.find(p=>p.id==='page-university')?.sections?.[0].body).toContain('B204');
    expect(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'}).format(new Date(event.startsAt))).toBe('11:00');
  });

  it('keeps maps within one coherent fictional district and separates visits from plans', () => {
    expect(content.mapPlaces).toHaveLength(7);
    expect(content.mapVisits).toHaveLength(3);
    expect(content.mapRoutes).toHaveLength(2);
    for(const route of content.mapRoutes!){
      const start=content.mapPlaces.find(p=>p.id===route.fromPlaceId)!;
      const end=content.mapPlaces.find(p=>p.id===route.toPlaceId)!;
      expect(route.points[0]).toEqual({x:start.x,y:start.y});
      expect(route.points.at(-1)).toEqual({x:end.x,y:end.y});
      expect(route.durationMinutes).toBeGreaterThan(0);
      expect(route.distanceKm).toBeGreaterThan(0);
    }
    expect(content.mapVisits!.every(v=>Date.parse(v.arrivedAt)<Date.parse(v.departedAt)&&Date.parse(v.departedAt)<Date.parse(content.system.startedAt))).toBe(true);
    expect(content.mapPlaces.every(p=>p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100)).toBe(true);
    expect(content.mapPlaces.some(p=>/Ain Sokhna|Mokattam|Brazil St/.test(p.address))).toBe(false);
  });

  it('provides independent stories, graph records and varied rich local pages', () => {
    expect(content.socialProfiles).toHaveLength(6);
    expect(content.socialPosts).toHaveLength(10);
    expect(content.socialStories).toHaveLength(3);
    expect(new Set(content.socialStories!.map(s=>s.mediaSrc)).size).toBe(3);
    expect(content.socialStories!.every(s=>Date.parse(s.createdAt)<Date.parse(s.expiresAt))).toBe(true);
    for(const p of content.socialProfiles!)for(const id of p.followingIds)expect(content.socialProfiles!.some(profile=>profile.id===id)).toBe(true);
    expect(content.browserPages).toHaveLength(7);
    expect(new Set(content.browserPages.map(p=>p.layout)).size).toBe(6);
    for(const p of content.browserPages)for(const link of p.links??[]){
      if(link.pageId)expect(content.browserPages.some(target=>target.id===link.pageId)).toBe(true);
      if(link.fileId)expect(content.files.some(target=>target.id===link.fileId)).toBe(true);
      if(link.placeId)expect(content.mapPlaces.some(target=>target.id===link.placeId)).toBe(true);
    }
    expect(content.browserPages.every(p=>p.host.endsWith('.example'))).toBe(true);
  });

  it('keeps actual media local and distinguishes blocked personal photography and voices', () => {
    expect(content.photos).toHaveLength(36);
    expect(new Set(content.photos.map(p=>p.src)).size).toBe(36);
    expect(content.photos.find(p=>p.assetId==='shot-01')).toMatchObject({ id: 'photo-cafe-cups', src: 'assets/phase-1-5/shot-01-cafe-cups.jpg', capturedAt: '2025-04-15T17:08:00+02:00', width: 900, height: 1200, placeId: 'place-1' });
    expect(content.photos.filter(p=>p.kind==='video')).toHaveLength(2);
    expect(content.photos.filter(p=>p.kind==='video').every(p=>p.caption?.includes('reference')&&p.posterSrc&&p.durationSeconds!>5)).toBe(true);
    expect(content.photos.filter(p=>/^photo-\d+$/.test(p.id)).every(p=>p.caption?.startsWith('Saved inspiration'))).toBe(true);
    expect(content.voiceMemos.every(m=>m.title.startsWith('English synthetic sample'))).toBe(true);
    expect(content.voiceMemos[0].durationSeconds).toBe(9.625);
    expect(content.voiceMemos.every(m=>m.waveform.length===32&&Math.max(...m.waveform)===1)).toBe(true);
    expect(content.contacts.every(c=>!('avatar' in c)&&c.phone.includes('••••'))).toBe(true);
    expect(JSON.stringify(content)).not.toMatch(/https?:\/\//);
  });

  it('keeps story volume modest and chronology complete without future sent records', () => {
    expect(content.emails).toHaveLength(14);
    expect(content.calendarEvents).toHaveLength(9);
    expect(content.callHistory).toHaveLength(10);
    expect(content.notes).toHaveLength(9);
    expect(content.files.length).toBeGreaterThanOrEqual(10);
    const chronology=buildChronology(content);
    expect(chronology.some(item=>item.id==='photo-receipt'&&item.placeId==='place-1')).toBe(true);
    expect(chronology.every((item,i)=>!i||Date.parse(chronology[i-1].at)<=Date.parse(item.at))).toBe(true);
    expect(chronology.filter(item=>item.type!=='appointment').every(item=>Date.parse(item.at)<=Date.parse(content.system.startedAt))).toBe(true);
    expect(content.calendarEvents.some(e=>e.status==='cancelled')).toBe(true);
    expect(content.calendarEvents.find(e=>e.id==='event-work-review')?.previousStartsAt).toBe(content.calendarEvents.find(e=>e.id==='event-work-cancelled')?.startsAt);
  });
});
