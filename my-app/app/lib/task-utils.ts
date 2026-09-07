import { TaskItem } from '../types/dashboard';

/**
 * 期限が設定されていないタスクかどうかを判定
 */
export function hasNoDueDate(task: TaskItem): boolean {
  return !task.dueDate && !task.dueTime;
}

/**
 * タスクが「今日（当日）」が期限かどうかを判定
 */
export function isDueToday(task: TaskItem, currentDate: Date = new Date()): boolean {
  if (hasNoDueDate(task)) {
    return false;
  }

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const currentDay = currentDate.getDate();
  const todayDateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(currentDay).padStart(2, '0')}`;
  const todayMonthDayStr = `${String(currentMonth).padStart(2, '0')}/${String(currentDay).padStart(2, '0')}`;

  // 1. dueDate が指定されている場合 (ISO文字列や YYYY-MM-DD など)
  if (task.dueDate) {
    const raw = task.dueDate.trim();

    // "YYYY-MM-DD" で始まる場合
    if (raw.startsWith(todayDateStr)) {
      return true;
    }

    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      // ローカル日付の一致
      const isLocalMatch =
        d.getFullYear() === currentYear &&
        d.getMonth() + 1 === currentMonth &&
        d.getDate() === currentDay;

      // Google Tasks 等の UTC 00:00:00 日付の一致 (タイムゾーン対策)
      const isUtcMatch =
        d.getUTCFullYear() === currentYear &&
        d.getUTCMonth() + 1 === currentMonth &&
        d.getUTCDate() === currentDay;

      if (isLocalMatch || isUtcMatch) {
        return true;
      }
    }
  }

  // 2. dueTime が指定されている場合
  if (task.dueTime) {
    const timeStr = task.dueTime.trim();

    // "18:00" や "9:30" などの時刻のみの場合は「今日の指定時刻」と判定
    if (/^\d{1,2}:\d{2}$/.test(timeStr)) {
      return true;
    }

    // "MM/DD" や "MM/DD HH:mm" 形式 (例: "09/08 18:00")
    if (timeStr.includes('/')) {
      const match = timeStr.match(/^(\d{1,2})\/(\d{1,2})/);
      if (match) {
        const m = parseInt(match[1], 10);
        const d = parseInt(match[2], 10);
        return m === currentMonth && d === currentDay;
      }
    }

    // "YYYY-MM-DD" 形式
    if (timeStr.startsWith(todayDateStr)) {
      return true;
    }
  }

  return false;
}

/**
 * タスクの期限表示ラベルを取得
 */
export function getDueBadgeInfo(task: TaskItem, currentDate: Date = new Date()): {
  label: string;
  isToday: boolean;
  isNoDue: boolean;
} {
  if (hasNoDueDate(task)) {
    return {
      label: '期限なし',
      isToday: false,
      isNoDue: true,
    };
  }

  const today = isDueToday(task, currentDate);
  if (today) {
    let time = '';
    if (task.dueTime) {
      // "18:00" または "MM/DD 18:00" の時間部分を抽出
      const parts = task.dueTime.split(' ');
      time = parts[parts.length - 1];
    }
    return {
      label: time ? `今日 ${time}` : '今日中',
      isToday: true,
      isNoDue: false,
    };
  }

  return {
    label: task.dueTime || task.dueDate || '別日',
    isToday: false,
    isNoDue: false,
  };
}
