'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Header } from './components/Header';
import { LimitCountdownCard } from './components/LimitCountdownCard';
import { NextEventCard } from './components/NextEventCard';
import { ScheduleTimeline } from './components/ScheduleTimeline';
import { TasksSection } from './components/TasksSection';
import { NewsTicker } from './components/NewsTicker';
import { SettingsModal } from './components/SettingsModal';
import {
  mockWeatherData,
  generateMockEvents,
  initialTasks,
  mockNewsList,
  initialSettings,
  fetchWeather,
  fetchCalendarEvents,
  fetchTasks,
  fetchNews,
} from './lib/mock-data';
import {
  WeatherData,
  CalendarEvent,
  TaskItem,
  NewsItem,
  DashboardSettings,
  TaskCategory,
  TaskPriority,
} from './types/dashboard';

export default function PersonalDashboardPage() {
  const { data: session, status } = useSession();
  const isGoogleAuthenticated = status === 'authenticated' && !!session?.accessToken;

  // リアルタイムクロック (毎秒同期)
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  
  // ダッシュボードState
  const [settings, setSettings] = useState<DashboardSettings>(initialSettings);
  const [weather, setWeather] = useState<WeatherData>(mockWeatherData);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [news, setNews] = useState<NewsItem[]>(mockNewsList);
  const [lastSynced, setLastSynced] = useState<Date>(new Date());
  const [isDataSyncedWithGoogle, setIsDataSyncedWithGoogle] = useState(false);
  
  // モーダル
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 天気データ取得関数
  const loadWeather = useCallback(async (city: string) => {
    try {
      const data = await fetchWeather(city);
      setWeather(data);
      setLastSynced(new Date());
    } catch (e) {
      console.error('Weather load error:', e);
    }
  }, []);

  // カレンダー & タスクデータ取得関数
  const loadCalendarAndTasks = useCallback(async () => {
    try {
      const [calResult, taskResult] = await Promise.all([
        fetchCalendarEvents(),
        fetchTasks(),
      ]);

      if (calResult.authenticated) {
        setEvents(calResult.events);
        setIsDataSyncedWithGoogle(true);
      } else {
        setEvents(calResult.events);
      }

      if (taskResult.authenticated) {
        setTasks(taskResult.tasks);
      } else {
        setTasks(taskResult.tasks);
      }
      setLastSynced(new Date());
    } catch (e) {
      console.error('Data sync error:', e);
    }
  }, []);

  // ニュースデータ取得関数
  const loadNews = useCallback(async () => {
    try {
      const newsData = await fetchNews();
      setNews(newsData);
    } catch (e) {
      console.error('News load error:', e);
    }
  }, []);

  const [isRefreshing, setIsRefreshing] = useState(false);

  // 手動一括更新ハンドラー
  const handleManualRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        loadCalendarAndTasks(),
        loadWeather(settings.weatherCity),
        loadNews(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [loadCalendarAndTasks, loadWeather, loadNews, settings.weatherCity]);

  // 初期ロード & 1秒ごとのクロックタイマー & 各種データ定期取得 & タブ復帰時再取得
  useEffect(() => {
    // 初回ロード
    loadWeather(settings.weatherCity);
    loadCalendarAndTasks();
    loadNews();

    // 1秒ごとの時計更新
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // 2分ごとのカレンダー・タスク再取得（より高頻度・リアルタイムに短縮）
    const dataTimer = setInterval(() => {
      loadCalendarAndTasks();
    }, 2 * 60 * 1000);

    // 10分ごとの天気再取得
    const weatherTimer = setInterval(() => {
      loadWeather(settings.weatherCity);
    }, 10 * 60 * 1000);

    // 15分ごとのニュース再取得
    const newsTimer = setInterval(() => {
      loadNews();
    }, 15 * 60 * 1000);

    // 画面に復帰した時（スマホや別タブでタスク編集後に戻った時）に即時同期
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadCalendarAndTasks();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      clearInterval(clockTimer);
      clearInterval(dataTimer);
      clearInterval(weatherTimer);
      clearInterval(newsTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [settings.weatherCity, loadWeather, loadCalendarAndTasks, loadNews, isGoogleAuthenticated]);

  // タスクの完了切り替え
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // タスクの新規追加
  const handleAddTask = (title: string, category: TaskCategory, priority: TaskPriority) => {
    const newTask: TaskItem = {
      id: `tsk-${Date.now()}`,
      title,
      category,
      priority,
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  // タスク削除
  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  // 目標時刻クイック変更
  const handleSetTargetHour = (hour: number) => {
    setSettings((prev) => ({ ...prev, limitTargetHour: hour }));
  };

  // モックデータ初期化
  const handleResetMockData = () => {
    setEvents(generateMockEvents());
    setTasks(initialTasks);
    setNews(mockNewsList);
    setLastSynced(new Date());
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#09090b] text-zinc-100 p-3 sm:p-4 md:p-5 flex flex-col justify-between select-none">
      {/* 背景のアンビエントライティングエフェクト (Linear / Apple風) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[55vw] h-[55vw] max-w-[650px] max-h-[650px] rounded-full bg-gradient-to-br from-indigo-900/15 via-sky-900/10 to-transparent blur-[120px]" />
        <div className="absolute top-[30%] -right-[15%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-gradient-to-bl from-purple-900/15 via-blue-900/10 to-transparent blur-[130px]" />
        <div className="absolute -bottom-[20%] left-[20%] w-[60vw] h-[50vw] max-w-[700px] max-h-[600px] rounded-full bg-gradient-to-t from-emerald-950/15 via-teal-950/10 to-transparent blur-[140px]" />
        {/* 微細グリッドパターン */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* コンテンツレイヤー (スクロール不要のタブレット Landscape フルビュー) */}
      <div className="relative z-10 flex flex-col h-full space-y-3 justify-between">
        {/* 1. ヘッダー (Top Bar) */}
        <Header
          weather={weather}
          currentTime={currentTime}
          onOpenSettings={() => setIsSettingsOpen(true)}
          targetHour={settings.limitTargetHour}
          targetMinute={settings.limitTargetMinute}
          isGoogleAuthenticated={isGoogleAuthenticated}
          googleUser={session?.user}
          onRefresh={handleManualRefresh}
          isRefreshing={isRefreshing}
        />

        {/* 2 & 3. メインコンテンツエリア (2カラム構成) */}
        <div className="grid grid-cols-12 gap-3 flex-1 min-h-0 overflow-hidden">
          {/* 左カラム: タイマー & 今日のタイムライン (5 cols) */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-3 h-full min-h-0 overflow-hidden">
            {/* 上部: 本日の活動リミット大型タイマー */}
            <div className="flex-shrink-0">
              <LimitCountdownCard
                currentTime={currentTime}
                targetHour={settings.limitTargetHour}
                targetMinute={settings.limitTargetMinute}
                onSetTargetHour={handleSetTargetHour}
              />
            </div>

            {/* 下部: 今日のタイムライン */}
            <div className="flex-1 min-h-0">
              <ScheduleTimeline
                events={events}
                currentTime={currentTime}
                isGoogleSynced={isGoogleAuthenticated && isDataSyncedWithGoogle}
              />
            </div>
          </div>

          {/* 右カラム: 本日の予定/次の予定 ＋ タスク & 進捗 (7 cols) */}
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-3 h-full min-h-0 overflow-hidden">
            {/* 上部: 本日の予定 / 次の予定カード */}
            <div className="flex-shrink-0">
              <NextEventCard
                events={events}
                currentTime={currentTime}
              />
            </div>

            {/* 下部: タスク & 進捗 (拡張されたToDo領域) */}
            <div className="flex-1 min-h-0">
              <TasksSection
                tasks={tasks}
                currentTime={currentTime}
                onToggleTask={handleToggleTask}
                onAddTask={handleAddTask}
                onDeleteTask={handleDeleteTask}
                isGoogleSynced={isGoogleAuthenticated && isDataSyncedWithGoogle}
              />
            </div>
          </div>
        </div>

        {/* 4. フッターエリア (Bottom Bar: ヘッドラインニュース) */}
        <div className="flex-shrink-0">
          <NewsTicker
            news={news}
            lastSynced={lastSynced}
          />
        </div>
      </div>

      {/* 設定モーダル */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
        onResetMockData={handleResetMockData}
      />
    </main>
  );
}
