'use client';

import React from 'react';
import { Calendar, CheckCircle2, Clock, Video, CircleDot, ExternalLink } from 'lucide-react';
import { CalendarEvent } from '../types/dashboard';

interface ScheduleTimelineProps {
  events: CalendarEvent[];
  currentTime: Date;
  isGoogleSynced?: boolean;
}

export function ScheduleTimeline({ events, currentTime, isGoogleSynced = false }: ScheduleTimelineProps) {
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  const parseTimeToMinutes = (timeStr: string) => {
    if (!timeStr || timeStr === '終日') return 0;
    const [h, m] = timeStr.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return 0;
    return h * 60 + m;
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'meeting':
        return {
          label: 'ミーティング',
          bg: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
        };
      case 'focus':
        return {
          label: '集中作業',
          bg: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
        };
      case 'health':
        return {
          label: '健康・運動',
          bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        };
      case 'work':
      default:
        return {
          label: '業務',
          bg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
        };
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4 border border-white/[0.08] flex flex-col h-full overflow-hidden shadow-xl">
      {/* セクションヘッダー */}
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30">
            <Calendar className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              今日のタイムライン
            </h3>
            <div className="flex items-center space-x-1.5 text-[10px]">
              <span className={isGoogleSynced ? "text-emerald-400 font-mono" : "text-zinc-500"}>
                {isGoogleSynced ? '● Google Calendar 同期中' : 'Google Calendar (プレビュー)'}
              </span>
            </div>
          </div>
        </div>
        <span className="text-[11px] font-mono text-zinc-400 bg-white/[0.03] px-2 py-0.5 rounded-md border border-white/5">
          {events.length} 件の予定
        </span>
      </div>


      {/* スケジュールリスト */}
      <div className="space-y-2.5 overflow-y-auto pr-1 custom-scrollbar flex-1">
        {events.map((evt, idx) => {
          const isAllDay = evt.isAllDay || evt.startTime === '終日';
          const startMin = parseTimeToMinutes(evt.startTime);
          const endMin = parseTimeToMinutes(evt.endTime);

          const isPast = !isAllDay && currentMinutes >= endMin;
          const isOngoing = isAllDay || (currentMinutes >= startMin && currentMinutes < endMin);
          const isUpcoming = !isAllDay && currentMinutes < startMin;

          const badge = getCategoryBadge(evt.category);

          return (
            <div
              key={evt.id}
              className={`relative flex items-center justify-between p-2.5 rounded-xl transition-all ${
                isOngoing
                  ? 'bg-indigo-950/40 border border-indigo-500/40 shadow-md shadow-indigo-950/50'
                  : isPast
                  ? 'bg-zinc-900/20 border border-white/[0.03] opacity-50'
                  : 'bg-zinc-900/50 border border-white/[0.05] hover:border-white/15'
              }`}
            >
              {/* 進行中インジケーターバー */}
              {isOngoing && (
                <div className="absolute left-0 top-1 bottom-1 w-1 bg-indigo-500 rounded-r" />
              )}

              {/* 時間 & タイトル */}
              <div className="flex items-center space-x-3 min-w-0 pl-1">
                {/* 時間表示 */}
                <div className="text-left w-20 flex-shrink-0">
                  {isAllDay ? (
                    <div className="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold font-mono">
                      終日
                    </div>
                  ) : (
                    <>
                      <div className={`font-mono text-xs font-bold ${isOngoing ? 'text-indigo-300' : 'text-zinc-300'}`}>
                        {evt.startTime}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-500">
                        〜 {evt.endTime}
                      </div>
                    </>
                  )}
                </div>

                {/* ディバイダー */}
                <div className="w-[1px] h-6 bg-white/10 flex-shrink-0" />

                {/* イベント情報 */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-zinc-200 truncate">
                      {evt.title}
                    </span>
                    {evt.isImportant && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-zinc-500 truncate flex items-center space-x-1.5 mt-0.5">
                    {evt.location && <span>{evt.location}</span>}
                    {evt.meetUrl && (
                      <span className="text-sky-400 flex items-center space-x-0.5">
                        <Video className="w-2.5 h-2.5" />
                        <span>Online</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 右側: カテゴリバッジ & ステータス */}
              <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${badge.bg}`}>
                  {badge.label}
                </span>
                {isOngoing && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
