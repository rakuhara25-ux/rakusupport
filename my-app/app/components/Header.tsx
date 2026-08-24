'use client';

import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  CloudRain, 
  Sun, 
  Cloud, 
  CloudLightning, 
  Snowflake,
  Droplets, 
  Wind,
  Maximize2, 
  Minimize2, 
  Sliders, 
  Sparkles,
  Wifi,
  Clock,
  RefreshCw
} from 'lucide-react';
import { WeatherData } from '../types/dashboard';

import { signIn, signOut } from 'next-auth/react';

interface HeaderProps {
  weather: WeatherData;
  currentTime: Date;
  onOpenSettings: () => void;
  targetHour: number;
  targetMinute: number;
  isGoogleAuthenticated?: boolean;
  googleUser?: { name?: string | null; email?: string | null; image?: string | null };
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function Header({
  weather,
  currentTime,
  onOpenSettings,
  targetHour,
  targetMinute,
  isGoogleAuthenticated = false,
  googleUser,
  onRefresh,
  isRefreshing = false,
}: HeaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn('Fullscreen request denied:', err);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch((err) => {
          console.warn('Exit fullscreen failed:', err);
        });
      }
      setIsFullscreen(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny':
        return <Sun className="w-6 h-6 text-amber-400 animate-spin-slow" />;
      case 'rain':
        return <CloudRain className="w-6 h-6 text-sky-400" />;
      case 'thunder':
        return <CloudLightning className="w-6 h-6 text-indigo-400" />;
      case 'snow':
        return <Snowflake className="w-6 h-6 text-sky-200" />;
      case 'cloudy':
        return <Cloud className="w-6 h-6 text-zinc-400" />;
      case 'partly-cloudy':
      default:
        return <CloudSun className="w-6 h-6 text-sky-400" />;
    }
  };

  // 日付フォーマット
  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dayNameJa = ['日', '月', '火', '水', '木', '金', '土'];
    const day = dayNames[d.getDay()];
    const dayJa = dayNameJa[d.getDay()];
    return {
      fullEn: `${year}.${String(month).padStart(2, '0')}.${String(date).padStart(2, '0')}`,
      dayBadge: `${day} / ${dayJa}`,
    };
  };

  // 時刻フォーマット
  const hours = String(currentTime.getHours()).padStart(2, '0');
  const minutes = String(currentTime.getMinutes()).padStart(2, '0');
  const seconds = String(currentTime.getSeconds()).padStart(2, '0');
  const dateInfo = formatDate(currentTime);

  return (
    <header className="w-full flex items-center justify-between px-6 py-3.5 glass-panel rounded-2xl border border-white/[0.08] shadow-2xl">
      {/* 左エリア: ロケーション & 今日の天気 & 明日の天気 */}
      <div className="flex items-center space-x-4">
        {/* 今日の天気 */}
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10 shadow-inner">
            {getWeatherIcon(weather.condition)}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-white font-mono">
                {weather.temp}°
              </span>
              <span className="text-[11px] font-medium text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-md border border-white/5">
                {weather.description}
              </span>
            </div>
            <div className="text-xs text-zinc-400 flex items-center space-x-1.5 mt-0.5">
              <span className="text-zinc-300 font-medium">{weather.city}</span>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-500 font-mono text-[11px]">{weather.tempMin}° / {weather.tempMax}°</span>
              <span className="text-zinc-600">•</span>
              <span className="text-sky-400 font-mono text-[11px] flex items-center space-x-0.5">
                <Droplets className="w-2.5 h-2.5 inline mr-0.5" />
                {weather.precipitation}%
              </span>
            </div>
          </div>
        </div>

        {/* 明日の天気予報 */}
        {weather.tomorrow && (
          <div className="hidden md:flex items-center space-x-2.5 pl-3.5 border-l border-white/10">
            <div className="p-1.5 rounded-lg bg-white/[0.03] border border-white/5">
              {getWeatherIcon(weather.tomorrow.condition)}
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] font-bold font-mono px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-500/25">
                  明日
                </span>
                <span className="text-xs font-semibold text-zinc-200">
                  {weather.tomorrow.description}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 font-mono flex items-center space-x-1.5 mt-0.5">
                <span className="text-zinc-300">{weather.tomorrow.tempMin}° / {weather.tomorrow.tempMax}°</span>
                <span className="text-zinc-600">•</span>
                <span className="text-sky-400 flex items-center">
                  <Droplets className="w-2.5 h-2.5 inline mr-0.5" />
                  {weather.tomorrow.precipitation}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 右エリア: 日付 & リアルタイムデジタル時計 & Google連携 & アクション */}
      <div className="flex items-center space-x-5">
        {/* Google 認証/連携ステータス */}
        <div>
          {isGoogleAuthenticated ? (
            <div
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition-colors cursor-pointer"
              onClick={() => signOut()}
              title="クリックしてGoogle連携解除 (ログアウト)"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="flex flex-col text-left">
                <span className="text-[11px] font-semibold text-zinc-200 line-clamp-1 max-w-[90px]">
                  {googleUser?.name?.split(' ')[0] || 'Google同期中'}
                </span>
                <span className="text-[9px] text-emerald-400 font-mono">Synced</span>
              </div>
            </div>
          ) : (
            <button
              onClick={() => signIn('google')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 hover:text-white border border-indigo-500/30 transition-all text-xs font-semibold shadow-sm active:scale-95"
              title="Googleカレンダー・Tasksと連携"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Googleと連携</span>
            </button>
          )}
        </div>

        {/* 日付表示 */}
        <div className="text-right hidden sm:block">
          <div className="flex items-center justify-end space-x-2">
            <span className="text-xs font-semibold text-zinc-300 tracking-wider">
              {mounted ? dateInfo.dayBadge : '---'}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              LIVE
            </span>
          </div>
          <div className="text-xs text-zinc-400 font-mono mt-0.5 tracking-tight">
            {mounted ? dateInfo.fullEn : '----.--.--'}
          </div>
        </div>

        {/* 超美麗リアルタイム時計 (等幅フォント) */}
        <div className="flex items-center bg-zinc-950/80 px-4 py-1.5 rounded-xl border border-white/10 shadow-inner">
          <div className="flex items-baseline font-mono tracking-tight select-none">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {mounted ? hours : '--'}
            </span>
            <span className="text-2xl sm:text-3xl font-light text-zinc-500 mx-0.5 animate-pulse">
              :
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {mounted ? minutes : '--'}
            </span>
            <span className="text-xs text-zinc-500 font-normal ml-1 mr-0.5">:</span>
            <span className="text-base sm:text-lg font-bold text-sky-400 w-[24px]">
              {mounted ? seconds : '--'}
            </span>
          </div>
        </div>

        {/* コントロールボタン群 */}
        <div className="flex items-center space-x-2 pl-2 border-l border-white/10">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="データを今すぐ手動更新"
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          )}
          <button
            onClick={onOpenSettings}
            title="ダッシュボード設定"
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-95"
          >
            <Sliders className="w-4 h-4" />
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? '全画面解除' : '全画面表示'}
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-95"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

