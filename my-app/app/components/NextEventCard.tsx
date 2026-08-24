'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Calendar, Video, MapPin, Clock, ArrowUpRight, Flame, BellRing } from 'lucide-react';
import { CalendarEvent } from '../types/dashboard';

interface NextEventCardProps {
  events: CalendarEvent[];
  currentTime: Date;
}

export function NextEventCard({ events, currentTime }: NextEventCardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 直近のイベントと残り時間を特定
  const eventStatus = useMemo(() => {
    if (!events || events.length === 0) {
      return null;
    }

    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const currentSeconds = currentTime.getSeconds();
    const currentTotalSec = currentMinutes * 60 + currentSeconds;

    // イベントの時間（HH:mm）を秒に変換
    const parseTimeToSeconds = (timeStr: string) => {
      if (!timeStr || timeStr === '終日') return -1;
      const [h, m] = timeStr.split(':').map(Number);
      if (isNaN(h) || isNaN(m)) return -1;
      return (h * 60 + m) * 60;
    };

    // 進行中のイベント、または次に始まるイベントを探す
    let activeEvent: CalendarEvent | null = null;
    let upcomingEvent: CalendarEvent | null = null;
    let minUpcomingDiff = Infinity;

    for (const evt of events) {
      if (evt.isAllDay || evt.startTime === '終日') continue;

      const startSec = parseTimeToSeconds(evt.startTime);
      const endSec = parseTimeToSeconds(evt.endTime);
      if (startSec < 0 || endSec < 0) continue;

      if (currentTotalSec >= startSec && currentTotalSec < endSec) {
        activeEvent = evt;
        break;
      }

      if (startSec > currentTotalSec) {
        const diff = startSec - currentTotalSec;
        if (diff < minUpcomingDiff) {
          minUpcomingDiff = diff;
          upcomingEvent = evt;
        }
      }
    }

    if (activeEvent) {
      const endSec = parseTimeToSeconds(activeEvent.endTime);
      const remainingSec = Math.max(0, endSec - currentTotalSec);
      const m = Math.floor(remainingSec / 60);
      const s = remainingSec % 60;
      return {
        type: 'active' as const,
        event: activeEvent,
        timeString: `${m}分${s}秒`,
        totalSec: remainingSec,
      };
    }

    if (upcomingEvent) {
      const startSec = parseTimeToSeconds(upcomingEvent.startTime);
      const remainingSec = Math.max(0, startSec - currentTotalSec);
      const h = Math.floor(remainingSec / 3600);
      const m = Math.floor((remainingSec % 3600) / 60);
      const s = remainingSec % 60;

      let timeText = '';
      if (h > 0) {
        timeText = `${h}時間${m}分`;
      } else {
        timeText = `${m}分${s}秒`;
      }

      return {
        type: 'upcoming' as const,
        event: upcomingEvent,
        timeString: timeText,
        totalSec: remainingSec,
        isUrgent: remainingSec <= 15 * 60, // 15分以内
      };
    }

    // すべて終了している場合はリスト先頭のイベントを参考表示
    return {
      type: 'completed' as const,
      event: events[0],
      timeString: '今日の予定は完了しました',
      totalSec: 0,
    };
  }, [events, currentTime]);

  if (!eventStatus || !eventStatus.event) {
    return (
      <div className="glass-panel rounded-2xl p-4 border border-white/[0.08] flex items-center justify-center text-zinc-500 text-sm">
        予定が登録されていません
      </div>
    );
  }

  const { type, event, timeString } = eventStatus;
  const isUrgent = type === 'upcoming' && 'isUrgent' in eventStatus && eventStatus.isUrgent;

  return (
    <div className={`glass-panel rounded-2xl p-4 border transition-all relative overflow-hidden ${type === 'active'
        ? 'border-emerald-500/40 bg-emerald-950/10'
        : isUrgent
          ? 'border-amber-500/40 bg-amber-950/10'
          : 'border-white/[0.08]'
      }`}>
      {/* 状態ラベル & カウントダウン */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2" suppressHydrationWarning>
          {type === 'active' ? (
            <span className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" suppressHydrationWarning>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span suppressHydrationWarning>進行中 {mounted ? `(残り ${timeString})` : ''}</span>
            </span>
          ) : type === 'upcoming' ? (
            <span className={`flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${isUrgent
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
              }`} suppressHydrationWarning>
              <Clock className="w-3 h-3" />
              <span suppressHydrationWarning>次の予定まで {mounted ? `あと ${timeString}` : '計算中...'}</span>
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-400">
              今日の予定終了
            </span>
          )}

          {event.isImportant && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
              重要
            </span>
          )}
        </div>

        {event.meetUrl && (
          <a
            href={event.meetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-2 py-0.5 rounded-lg border border-sky-500/20 transition-colors"
          >
            <Video className="w-3 h-3" />
            <span>参加</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        )}
      </div>

      {/* 予定タイトル */}
      <div className="flex items-start justify-between">
        <div>
          <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight line-clamp-1">
            {event.title}
          </h4>
          <div className="flex items-center space-x-3 text-xs text-zinc-400 mt-1">
            <span className="font-mono text-zinc-300 font-medium">
              {event.startTime} - {event.endTime}
            </span>
            {event.location && (
              <span className="flex items-center space-x-1 text-zinc-500 truncate max-w-[180px]">
                <MapPin className="w-3 h-3" />
                <span className="truncate">{event.location}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
