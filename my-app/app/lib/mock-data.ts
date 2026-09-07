import { WeatherData, CalendarEvent, TaskItem, NewsItem, DashboardSettings } from '../types/dashboard';

export const initialSettings: DashboardSettings = {
  limitTargetHour: 24, // 24:00 (midnight)
  limitTargetMinute: 0,
  userName: 'Raku',
  weatherCity: 'Ishikawa',
  autoRefreshIntervalSec: 60,
};


export const mockWeatherData: WeatherData = {
  city: '石川（金沢）',
  condition: 'partly-cloudy',
  temp: 25,
  feelsLike: 26,
  tempMin: 20,
  tempMax: 29,
  precipitation: 10,
  humidity: 62,
  windSpeed: 2.8,
  description: '晴れ時々曇り',
  iconName: 'CloudSun',
  updatedAt: '17:30',
  tomorrow: {
    condition: 'sunny',
    tempMin: 22,
    tempMax: 31,
    precipitation: 20,
    description: '晴れ',
  },
};

// 今日のスケジュール（現在時刻に合わせてリアルな時間帯を設定）
export function generateMockEvents(): CalendarEvent[] {
  const now = new Date();
  const currentHour = now.getHours();

  // 現在時刻に基づいた適切なタイムスロット生成
  const formatH = (h: number) => String(((h % 24) + 24) % 24).padStart(2, '0');

  return [
    {
      id: 'evt-1',
      title: 'プロダクト定例 & スプリントレビュー',
      startTime: `${formatH(currentHour)}:00`,
      endTime: `${formatH(currentHour + 1)}:00`,
      category: 'meeting',
      location: 'Google Meet',
      meetUrl: 'https://meet.google.com',
      isImportant: true,
    },
    {
      id: 'evt-2',
      title: 'UI/UX デザインシステム更新検討',
      startTime: `${formatH(currentHour + 1)}:30`,
      endTime: `${formatH(currentHour + 2)}:30`,
      category: 'focus',
      location: 'Figma Workspace',
    },
    {
      id: 'evt-3',
      title: 'クライアント向けプロジェクト進捗同期',
      startTime: `${formatH(currentHour + 3)}:00`,
      endTime: `${formatH(currentHour + 3)}:45`,
      category: 'work',
      location: 'Zoom Room A',
      isImportant: false,
    },
    {
      id: 'evt-4',
      title: 'イブニング・ワークアウト & リフレッシュ',
      startTime: `${formatH(currentHour + 4)}:30`,
      endTime: `${formatH(currentHour + 5)}:30`,
      category: 'health',
      location: 'ジム / Shibuya',
    },
  ];
}

export const initialTasks: TaskItem[] = [
  {
    id: 'tsk-1',
    title: 'タブレットダッシュボードのUI/UX最終調整',
    category: 'Design',
    priority: 'high',
    completed: false,
    dueTime: '18:00',
  },
  {
    id: 'tsk-2',
    title: 'Google API OAuth連携仕様のドラフト作成',
    category: 'Dev',
    priority: 'high',
    completed: true,
    dueTime: '15:30',
  },
  {
    id: 'tsk-3',
    title: '週次パフォーマンスメトリクスの集計とレポート提出',
    category: 'Work',
    priority: 'medium',
    completed: true,
    dueTime: '16:00',
  },
  {
    id: 'tsk-4',
    title: '新規フィーチャーのコードレビュー（PR #142）',
    category: 'Dev',
    priority: 'medium',
    completed: false,
    dueTime: '19:30',
  },
  {
    id: 'tsk-5',
    title: '水分補給（2L目標）とストレッチ',
    category: 'Habit',
    priority: 'low',
    completed: false,
  },
  {
    id: 'tsk-6',
    title: '明日の最優先タスク3件のピックアップ',
    category: 'Personal',
    priority: 'low',
    completed: false,
    dueTime: '23:00',
  },
  {
    id: 'tsk-7',
    title: '来週の四半期ミーティング資料作成（明日以降の予定）',
    category: 'Work',
    priority: 'medium',
    completed: false,
    dueDate: '2099-12-31',
    dueTime: '12/31 10:00',
  },
];

export const mockNewsList: NewsItem[] = [
  {
    id: 'news-1',
    title: '次世代AIエージェントフレームワークが発表、マルチモーダル推論が大幅に高速化',
    source: 'TechCrunch Japan',
    category: 'AI',
    timeAgo: '12分前',
  },
  {
    id: 'news-2',
    title: 'Web標準化団体、低遅延リアルタイムストリーミングの新プロトコル仕様を策定',
    source: 'Hacker News',
    category: 'Tech',
    timeAgo: '35分前',
  },
  {
    id: 'news-3',
    title: 'ミニマリズムとグラスモフィズムを融合した2026年UIデザインのグローバルトレンド',
    source: 'Design Digest',
    category: 'Design',
    timeAgo: '1時間前',
  },
  {
    id: 'news-4',
    title: '主要クラウドプロバイダ、エッジコンピューティング環境の省電力性能を30%改善',
    source: 'Nikkei Tech',
    category: 'Economy',
    timeAgo: '2時間前',
  },
  {
    id: 'news-5',
    title: 'オープンソースコミュニティ主導による次世代Webフォントレンダリング技術が公開',
    source: 'GitHub Blog',
    category: 'Tech',
    timeAgo: '3時間前',
  },
];

export interface FetchCalendarResult {
  authenticated: boolean;
  events: CalendarEvent[];
  user?: { name?: string | null; email?: string | null; image?: string | null };
}

export interface FetchTasksResult {
  authenticated: boolean;
  tasks: TaskItem[];
  user?: { name?: string | null; email?: string | null; image?: string | null };
}

export async function fetchCalendarEvents(): Promise<FetchCalendarResult> {
  try {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const localDate = `${y}-${m}-${d}`;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tokyo';

    const url = `/api/calendar?date=${localDate}&timeZone=${encodeURIComponent(timeZone)}&_t=${Date.now()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Calendar fetch failed: ${res.statusText}`);
    }
    const data = await res.json();
    if (data.authenticated && Array.isArray(data.events)) {
      return { authenticated: true, events: data.events, user: data.user };
    }
    // 未認証の場合はモックデータをフォールバックとして返す
    return { authenticated: false, events: generateMockEvents() };
  } catch (err) {
    console.warn('Using fallback mock calendar events:', err);
    return { authenticated: false, events: generateMockEvents() };
  }
}

export async function fetchTasks(): Promise<FetchTasksResult> {
  try {
    const res = await fetch(`/api/tasks?_t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Tasks fetch failed: ${res.statusText}`);
    }
    const data = await res.json();
    if (data.authenticated && Array.isArray(data.tasks)) {
      return { authenticated: true, tasks: data.tasks, user: data.user };
    }
    return { authenticated: false, tasks: initialTasks };
  } catch (err) {
    console.warn('Using fallback mock tasks:', err);
    return { authenticated: false, tasks: initialTasks };
  }
}


export async function fetchWeather(city = 'Tokyo'): Promise<WeatherData> {
  try {
    const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
    if (!res.ok) {
      throw new Error(`Weather fetch failed: ${res.statusText}`);
    }
    const data: WeatherData = await res.json();
    return data;
  } catch (err) {
    console.warn('Using fallback mock weather data due to fetch error:', err);
    return mockWeatherData;
  }
}


export async function fetchNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch('/api/news', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Failed to fetch news: ${res.statusText}`);
    }
    const data = await res.json();
    if (data.news && data.news.length > 0) {
      return data.news;
    }
    return mockNewsList;
  } catch (err) {
    console.warn('Using fallback mock news data:', err);
    return mockNewsList;
  }
}
