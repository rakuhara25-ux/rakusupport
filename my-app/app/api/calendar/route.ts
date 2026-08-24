import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { CalendarEvent, EventCategory } from '@/app/types/dashboard';

export const dynamic = 'force-dynamic';

function categorizeEvent(summary = '', description = '', location = ''): EventCategory {
  const text = `${summary} ${description} ${location}`.toLowerCase();
  if (text.includes('meet') || text.includes('zoom') || text.includes('会議') || text.includes('mtg') || text.includes('定例') || text.includes('面談') || text.includes('1on1')) {
    return 'meeting';
  }
  if (text.includes('ジム') || text.includes('workout') || text.includes('運動') || text.includes('病院') || text.includes('健康') || text.includes('ランニング')) {
    return 'health';
  }
  if (text.includes('集中') || text.includes('focus') || text.includes('開発') || text.includes('設計') || text.includes('デザイン') || text.includes('執筆')) {
    return 'focus';
  }
  if (text.includes('買い物') || text.includes('プライベート') || text.includes('休み') || text.includes('旅行') || text.includes('ランチ') || text.includes('ディナー')) {
    return 'personal';
  }
  return 'work';
}

function formatTimeString(dateTimeString?: string, timeZone = 'Asia/Tokyo', defaultTime = '00:00'): string {
  if (!dateTimeString) return defaultTime;
  const d = new Date(dateTimeString);
  if (isNaN(d.getTime())) return defaultTime;
  try {
    const formatter = new Intl.DateTimeFormat('ja-JP', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return formatter.format(d);
  } catch {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.accessToken) {
      return NextResponse.json(
        { authenticated: false, message: 'Google未連携', events: [] },
        { status: 200 }
      );
    }

    const { searchParams } = new URL(request.url);
    const timeZone = searchParams.get('timeZone') || 'Asia/Tokyo';

    // 日本時間（または指定タイムゾーン）における「今日」の日付（YYYY-MM-DD）を取得
    const now = new Date();
    let todayDateStr = searchParams.get('date');
    if (!todayDateStr) {
      const jstFormatter = new Intl.DateTimeFormat('ja-JP', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const parts = jstFormatter.formatToParts(now);
      const y = parts.find((p) => p.type === 'year')?.value;
      const m = parts.find((p) => p.type === 'month')?.value;
      const d = parts.find((p) => p.type === 'day')?.value;
      todayDateStr = `${y}-${m}-${d}`;
    }

    // 今日の開始（00:00:00 JST）と終了（23:59:59 JST）のUTCミリ秒を計算
    // 例: "2026-08-25T00:00:00+09:00"
    const startOfDay = new Date(`${todayDateStr}T00:00:00+09:00`);
    const endOfDay = new Date(`${todayDateStr}T23:59:59.999+09:00`);

    // 終日予定や跨ぎ予定を確実に拾うため、広めに検索（前日〜翌日）
    const fetchMin = new Date(startOfDay.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const fetchMax = new Date(endOfDay.getTime() + 24 * 60 * 60 * 1000).toISOString();

    const calendarUrl = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    calendarUrl.searchParams.set('timeMin', fetchMin);
    calendarUrl.searchParams.set('timeMax', fetchMax);
    calendarUrl.searchParams.set('singleEvents', 'true');
    calendarUrl.searchParams.set('orderBy', 'startTime');
    calendarUrl.searchParams.set('timeZone', timeZone);

    const res = await fetch(calendarUrl.toString(), {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Google Calendar API Error:', res.status, errText);
      return NextResponse.json(
        { authenticated: true, error: `Google API Error: ${res.statusText}`, events: [] },
        { status: res.status }
      );
    }

    const data = await res.json();
    const rawItems = data.items || [];

    const formattedEvents: CalendarEvent[] = [];

    for (const item of rawItems) {
      if (item.status === 'cancelled') continue;

      const summary = item.summary || '（タイトルなし）';
      const category = categorizeEvent(summary, item.description, item.location);
      const isImportant = summary.includes('重要') || summary.includes('必須') || summary.includes('締切');
      const meetUrl = item.hangoutLink || item.conferenceData?.entryPoints?.[0]?.uri || undefined;

      // 1. 終日予定 (start.date が存在し、start.dateTime がない場合)
      if (item.start?.date && !item.start?.dateTime) {
        const startDate = item.start.date; // e.g. "2026-08-25"
        const endDate = item.end?.date || startDate; // e.g. "2026-08-26" (Googleカレンダーの終日終了日は翌日0時)

        // 今日の日付が [startDate, endDate) の範囲内にあるか判定
        if (todayDateStr >= startDate && todayDateStr < endDate) {
          formattedEvents.push({
            id: item.id || `evt-${Math.random()}`,
            title: summary,
            startTime: '終日',
            endTime: '終日',
            category,
            location: item.location || undefined,
            meetUrl,
            isImportant,
            isAllDay: true,
          });
        }
      } 
      // 2. 時間指定予定 (start.dateTime がある場合)
      else if (item.start?.dateTime) {
        const eventStart = new Date(item.start.dateTime);
        const eventEnd = item.end?.dateTime ? new Date(item.end.dateTime) : new Date(eventStart.getTime() + 60 * 60 * 1000);

        // イベントが今日（JST 00:00〜23:59）と重複しているか判定
        if (eventEnd.getTime() > startOfDay.getTime() && eventStart.getTime() < endOfDay.getTime()) {
          const startTime = formatTimeString(item.start.dateTime, timeZone, '09:00');
          const endTime = formatTimeString(item.end?.dateTime, timeZone, '10:00');

          formattedEvents.push({
            id: item.id || `evt-${Math.random()}`,
            title: summary,
            startTime,
            endTime,
            category,
            location: item.location || undefined,
            meetUrl,
            isImportant,
            isAllDay: false,
          });
        }
      }
    }

    // 終日予定を先頭に、その後に開始時刻順で並び替え
    formattedEvents.sort((a, b) => {
      if (a.isAllDay && !b.isAllDay) return -1;
      if (!a.isAllDay && b.isAllDay) return 1;
      return a.startTime.localeCompare(b.startTime);
    });

    console.log(`[Google Calendar] Query date: ${todayDateStr} (${timeZone}), found ${formattedEvents.length} events for today`);

    return NextResponse.json({
      authenticated: true,
      user: session.user,
      date: todayDateStr,
      events: formattedEvents,
    });
  } catch (error) {
    console.error('Calendar route error:', error);
    return NextResponse.json(
      { authenticated: false, error: 'Internal Server Error', events: [] },
      { status: 500 }
    );
  }
}
