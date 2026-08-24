import { NextResponse } from 'next/server';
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

function formatTimeString(isoString?: string, defaultTime = '00:00'): string {
  if (!isoString) return defaultTime;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return defaultTime;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.accessToken) {
      return NextResponse.json(
        { authenticated: false, message: 'Google未連携', events: [] },
        { status: 200 } // 200で返しフロントで扱いやすくする
      );
    }

    // 今日の開始（00:00:00）と終了（23:59:59）
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const timeMin = startOfDay.toISOString();
    const timeMax = endOfDay.toISOString();

    const calendarUrl = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    calendarUrl.searchParams.set('timeMin', timeMin);
    calendarUrl.searchParams.set('timeMax', timeMax);
    calendarUrl.searchParams.set('singleEvents', 'true');
    calendarUrl.searchParams.set('orderBy', 'startTime');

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

    const formattedEvents: CalendarEvent[] = rawItems.map((item: any) => {
      const startTime = formatTimeString(item.start?.dateTime || item.start?.date, '09:00');
      const endTime = formatTimeString(item.end?.dateTime || item.end?.date, '10:00');
      const summary = item.summary || '（タイトルなし）';
      const category = categorizeEvent(summary, item.description, item.location);
      const isImportant = summary.includes('重要') || summary.includes('必須') || summary.includes('締切');
      const meetUrl = item.hangoutLink || item.conferenceData?.entryPoints?.[0]?.uri || undefined;

      return {
        id: item.id || `evt-${Math.random()}`,
        title: summary,
        startTime,
        endTime,
        category,
        location: item.location || undefined,
        meetUrl,
        isImportant,
      };
    });

    return NextResponse.json({
      authenticated: true,
      user: session.user,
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
