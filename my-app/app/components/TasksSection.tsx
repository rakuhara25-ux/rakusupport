'use client';

import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  ListTodo,
  Flame,
  Tag,
  Sparkles,
  Trash2,
  Check,
  Clock
} from 'lucide-react';
import { TaskItem, TaskCategory, TaskPriority } from '../types/dashboard';
import { isDueToday, hasNoDueDate, getDueBadgeInfo } from '../lib/task-utils';

interface TasksSectionProps {
  tasks: TaskItem[];
  currentTime?: Date;
  onToggleTask: (taskId: string) => void;
  onAddTask?: (title: string, category: TaskCategory, priority: TaskPriority) => void;
  onDeleteTask: (taskId: string) => void;
  isGoogleSynced?: boolean;
}

export function TasksSection({
  tasks,
  currentTime = new Date(),
  onToggleTask,
  onAddTask,
  onDeleteTask,
  isGoogleSynced = false,
}: TasksSectionProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // 1. 表示対象タスク: 「その日が期限のタスク」＋「期限が設定されていないタスク」
  const displayedTasks = useMemo(() => {
    return tasks.filter((t) => isDueToday(t, currentTime) || hasNoDueDate(t));
  }, [tasks, currentTime]);

  // 2. 「その日が期限のタスク」のみを抽出（消化ステータス算出用）
  const dueTodayTasks = useMemo(() => {
    return tasks.filter((t) => isDueToday(t, currentTime));
  }, [tasks, currentTime]);

  // 今日の消化ステータス計算（今日期限のタスクの完了度を参照）
  const dueTodayTotal = dueTodayTasks.length;
  const dueTodayCompleted = dueTodayTasks.filter((t) => t.completed).length;
  const progressPercent =
    dueTodayTotal > 0 ? Math.round((dueTodayCompleted / dueTodayTotal) * 100) : (dueTodayTotal === 0 ? 100 : 0);

  // 表示中タスクの全件・完了件数（タブ表示用）
  const totalDisplayed = displayedTasks.length;
  const completedDisplayed = displayedTasks.filter((t) => t.completed).length;

  // フィルタリング（表示対象タスクに対して適用）
  const filteredTasks = displayedTasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return {
          badge: 'bg-red-500/15 text-red-300 border-red-500/30',
          dot: 'bg-red-500',
          label: '高',
        };
      case 'medium':
        return {
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          dot: 'bg-amber-500',
          label: '中',
        };
      case 'low':
      default:
        return {
          badge: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
          dot: 'bg-zinc-500',
          label: '低',
        };
    }
  };

  const getCategoryColor = (cat: TaskCategory) => {
    switch (cat) {
      case 'Work':
        return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
      case 'Dev':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'Design':
        return 'text-pink-400 bg-pink-500/10 border-pink-500/20';
      case 'Habit':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Personal':
      default:
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-white/[0.08] flex flex-col h-full overflow-hidden shadow-2xl">
      {/* 上部: タイトル & Google Tasks同期バッジ */}
      <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <ListTodo className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              タスク
            </h3>
            <span className={`text-[11px] ${isGoogleSynced ? 'text-emerald-400 font-mono' : 'text-zinc-500'}`}>
              {isGoogleSynced ? '● Google Tasks 同期中' : 'Google Tasks (プレビュー)'}
            </span>
          </div>
        </div>


        {/* フィルタ切り替えタブ */}
        <div className="flex items-center space-x-1 bg-black/40 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${filter === 'all'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
              }`}
          >
            すべて ({totalDisplayed})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${filter === 'pending'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
              }`}
          >
            未完了 ({totalDisplayed - completedDisplayed})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${filter === 'completed'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
              }`}
          >
            完了 ({completedDisplayed})
          </button>
        </div>
      </div>

      {/* 今日の消化率プログレスカード（今日期限のタスクの完了度を参照） */}
      <div className="my-3.5 p-3.5 rounded-xl bg-zinc-950/70 border border-white/5">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-zinc-400 font-medium">消化ステータス</span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              今日期限: {dueTodayCompleted} / {dueTodayTotal} 完了
            </span>
          </div>
          <span className="font-mono text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-sky-400">
            {progressPercent}%
          </span>
        </div>
        <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden p-[1px] border border-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 transition-all duration-500 shadow-sm shadow-emerald-500/50"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* タスク一覧（スクロールエリア: 今日期限＋期限未設定） */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
        {filteredTasks.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-zinc-500 text-xs">
            <Check className="w-8 h-8 text-zinc-600 mb-2 opacity-60" />
            <span>該当するタスクはありません</span>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const pStyle = getPriorityStyle(task.priority);
            const catStyle = getCategoryColor(task.category);
            const dueBadge = getDueBadgeInfo(task, currentTime);

            return (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 ${task.completed
                    ? 'bg-zinc-900/20 border border-white/[0.03] opacity-60 hover:opacity-80'
                    : 'bg-zinc-900/60 border border-white/[0.06] hover:border-white/20 hover:bg-zinc-900/90 shadow-sm'
                  }`}
              >
                {/* チェックボックス & タイトル */}
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <button
                    type="button"
                    className={`p-1 rounded-lg transition-colors flex-shrink-0 ${task.completed
                        ? 'text-emerald-400'
                        : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 fill-emerald-500/20" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm font-medium transition-all truncate ${task.completed
                          ? 'line-through text-zinc-500'
                          : 'text-zinc-200 group-hover:text-white'
                        }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-0.5">
                      {dueBadge.isToday ? (
                        <span className="text-[10px] font-mono text-sky-400/90 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {dueBadge.label}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-zinc-500">
                          {dueBadge.label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* バッジ & 削除ボタン */}
                <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${catStyle}`}>
                    {task.category}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border ${pStyle.badge}`}>
                    {pStyle.label}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteTask(task.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 rounded transition-opacity"
                    title="タスクを削除"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
