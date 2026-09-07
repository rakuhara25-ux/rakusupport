export type WeatherCondition = 'sunny' | 'partly-cloudy' | 'cloudy' | 'rain' | 'thunder' | 'snow';

export interface DailyForecast {
  condition: WeatherCondition;
  tempMin: number;
  tempMax: number;
  precipitation: number; // 降水確率 %
  description: string;
}

export interface WeatherData {
  city: string;
  condition: WeatherCondition;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  precipitation: number; // 降水確率 %
  humidity: number; // 湿度 %
  windSpeed: number; // m/s
  description: string;
  iconName: string;
  updatedAt: string;
  tomorrow?: DailyForecast;
}

export type EventCategory = 'work' | 'meeting' | 'focus' | 'personal' | 'health';

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string; // ISO or "HH:mm" or "終日"
  endTime: string;   // ISO or "HH:mm" or "終日"
  category: EventCategory;
  location?: string;
  meetUrl?: string;
  isImportant?: boolean;
  isAllDay?: boolean;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory = 'Work' | 'Dev' | 'Design' | 'Personal' | 'Habit';

export interface TaskItem {
  id: string;
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  completed: boolean;
  dueTime?: string;
  dueDate?: string;
}

export type NewsCategory = 'Tech' | 'Global' | 'AI' | 'Design' | 'Economy';

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  category: NewsCategory;
  timeAgo: string;
  url?: string;
}

export interface DashboardSettings {
  limitTargetHour: number; // e.g. 24 for 24:00 (midnight), 23 for 23:00
  limitTargetMinute: number;
  userName: string;
  weatherCity: string;
  autoRefreshIntervalSec: number;
}

