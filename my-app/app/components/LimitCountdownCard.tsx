'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Timer, Zap, Moon, Sparkles, ChevronRight, Clock } from 'lucide-react';

interface LimitCountdownCardProps {
  currentTime: Date;
  targetHour: number; // 24 = midnight
  targetMinute: number;
  onSetTargetHour: (hour: number) => void;
}

export function LimitCountdownCard({
  currentTime,
  targetHour,
  targetMinute,
  onSetTargetHour,
}: LimitCountdownCardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 残り時間 & 進捗率の計算
  const { hoursLeft, minutesLeft, secondsLeft, totalSecondsLeft, progressPercent, isOverdue } =
    useMemo(() => {
      const now = currentTime;
      const target = new Date(now);

      // 目標時刻の設定（24時の場合は翌日00:00）
      if (targetHour >= 24) {
        target.setDate(target.getDate() + 1);
        target.setHours(targetHour - 24, targetMinute, 0, 0);
      } else {
        target.setHours(targetHour, targetMinute, 0, 0);
      }

      if (target.getTime() < now.getTime()) {
        // 既に目標時刻を過ぎている場合
        target.setDate(target.getDate() + 1);
      }

      const diffMs = target.getTime() - now.getTime();
      const totalSec = Math.max(0, Math.floor(diffMs / 1000));

      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;

      // 1日の活動サイクル進捗（朝7:00起点から目標時刻までを100%とした進捗）
      const dayStart = new Date(now);
      dayStart.setHours(7, 0, 0, 0);
      if (dayStart.getTime() > target.getTime()) {
        dayStart.setDate(dayStart.getDate() - 1);
      }

      const totalSpan = target.getTime() - dayStart.getTime();
      const elapsed = now.getTime() - dayStart.getTime();
      let percent = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100)));
      if (isNaN(percent)) percent = 50;

      return {
        hoursLeft: String(h).padStart(2, '0'),
        minutesLeft: String(m).padStart(2, '0'),
        secondsLeft: String(s).padStart(2, '0'),
        totalSecondsLeft: totalSec,
        progressPercent: percent,
        isOverdue: diffMs <= 0,
      };
    }, [currentTime, targetHour, targetMinute]);

  const quickPresets = [
    { label: '22:00', hour: 22 },
    { label: '23:00', hour: 23 },
    { label: '24:00', hour: 24 },
    { label: '01:00', hour: 25 },
  ];

  return (
    <div className="relative overflow-hidden glass-panel rounded-2xl p-5 border border-white/[0.08] flex flex-col justify-between shadow-xl group">
      {/* 背景の微細なアンビエントグラデーション */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* トップヘッダー */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              活動リミット
            </span>
            <div className="text-[11px] text-zinc-500">
              目標就寝/終了: {targetHour === 24 ? '24:00 (00:00)' : targetHour === 25 ? '翌01:00' : `${targetHour}:00`}
            </div>
          </div>
        </div>

        {/* プリセット選択ボタン */}
        <div className="flex items-center space-x-1 bg-black/40 p-1 rounded-xl border border-white/5">
          {quickPresets.map((preset) => (
            <button
              key={preset.hour}
              onClick={() => onSetTargetHour(preset.hour)}
              className={`px-2 py-0.5 text-[10px] font-mono rounded-lg transition-all ${
                targetHour === preset.hour
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* 大型タイマー表示 */}
      <div className="my-3 z-10" suppressHydrationWarning>
        <div className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider mb-1 flex items-center justify-between">
          <span>残り活動可能時間</span>
          <span className="text-indigo-400 font-bold" suppressHydrationWarning>
            {mounted ? `${progressPercent}% 消化` : '--% 消化'}
          </span>
        </div>

        <div className="flex items-baseline justify-start space-x-2 font-mono" suppressHydrationWarning>
          <div className="bg-zinc-950/80 px-3.5 py-2 rounded-xl border border-white/10 shadow-inner flex items-baseline" suppressHydrationWarning>
            <span className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-zinc-100 to-zinc-400 tracking-tight" suppressHydrationWarning>
              {mounted ? hoursLeft : '--'}
            </span>
            <span className="text-xs text-zinc-500 ml-1 font-sans mr-2">時間</span>

            <span className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-zinc-100 to-zinc-400 tracking-tight" suppressHydrationWarning>
              {mounted ? minutesLeft : '--'}
            </span>
            <span className="text-xs text-zinc-500 ml-1 font-sans mr-2">分</span>

            <span className="text-2xl sm:text-3xl font-bold text-sky-400" suppressHydrationWarning>
              {mounted ? secondsLeft : '--'}
            </span>
            <span className="text-xs text-sky-500/80 ml-1 font-sans">秒</span>
          </div>
        </div>
      </div>

      {/* 繊細なプログレスバー */}
      <div className="space-y-1.5 z-10" suppressHydrationWarning>
        <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden p-[1px] border border-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-400 transition-all duration-500 shadow-sm shadow-indigo-500/50"
            style={{ width: mounted ? `${progressPercent}%` : '0%' }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono" suppressHydrationWarning>
          <span>07:00 起床</span>
          <span className="text-zinc-400" suppressHydrationWarning>
            {mounted
              ? totalSecondsLeft > 0
                ? `残り ${Math.floor(totalSecondsLeft / 3600)}時間${Math.floor((totalSecondsLeft % 3600) / 60)}分`
                : '目標時刻に到達'
              : '計算中...'}
          </span>
          <span>{targetHour >= 24 ? '24:00' : `${targetHour}:00`} 完了</span>
        </div>
      </div>
    </div>
  );
}
