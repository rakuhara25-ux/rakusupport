'use client';

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  ListTodo, 
  Plus, 
  Flame, 
  Tag, 
  Sparkles, 
  Trash2,
  Check
} from 'lucide-react';
import { TaskItem, TaskCategory, TaskPriority } from '../types/dashboard';

interface TasksSectionProps {
  tasks: TaskItem[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (title: string, category: TaskCategory, priority: TaskPriority) => void;
  onDeleteTask: (taskId: string) => void;
  isGoogleSynced?: boolean;
}

export function TasksSection({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  isGoogleSynced = false,
}: TasksSectionProps) {

  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('Work');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [isAdding, setIsAdding] = useState(false);

  // 進捗率計算
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // フィルタリング
  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(newTaskTitle.trim(), newCategory, newPriority);
    setNewTaskTitle('');
    setIsAdding(false);
  };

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
              本日のタスク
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
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
              filter === 'all'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            すべて ({totalTasks})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
              filter === 'pending'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            未完了 ({totalTasks - completedTasks})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-2.5 py-1 text-xs rounded-lg transition-all ${
              filter === 'completed'
                ? 'bg-zinc-800 text-white font-medium shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            完了 ({completedTasks})
          </button>
        </div>
      </div>

      {/* 今日の消化率プログレスカード */}
      <div className="my-3.5 p-3.5 rounded-xl bg-zinc-950/70 border border-white/5">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-zinc-400 font-medium">消化ステータス</span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {completedTasks} / {totalTasks} 完了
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

      {/* タスク一覧（スクロールエリア） */}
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

            return (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                  task.completed
                    ? 'bg-zinc-900/20 border border-white/[0.03] opacity-60 hover:opacity-80'
                    : 'bg-zinc-900/60 border border-white/[0.06] hover:border-white/20 hover:bg-zinc-900/90 shadow-sm'
                }`}
              >
                {/* チェックボックス & タイトル */}
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <button
                    type="button"
                    className={`p-1 rounded-lg transition-colors flex-shrink-0 ${
                      task.completed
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
                      className={`text-xs sm:text-sm font-medium transition-all truncate ${
                        task.completed
                          ? 'line-through text-zinc-500'
                          : 'text-zinc-200 group-hover:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.dueTime && (
                      <span className="text-[10px] font-mono text-zinc-500">
                        期限: {task.dueTime}
                      </span>
                    )}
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
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* タスククイック追加フォーム */}
      <div className="pt-3 mt-2 border-t border-white/[0.06]">
        {isAdding ? (
          <form onSubmit={handleCreateTask} className="space-y-2 bg-zinc-950/80 p-2.5 rounded-xl border border-white/10">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="新しいタスクを入力..."
              autoFocus
              className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none px-1"
            />
            <div className="flex items-center justify-between pt-1 border-t border-white/5">
              <div className="flex items-center space-x-1.5 text-[11px]">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                  className="bg-zinc-900 text-zinc-300 text-[10px] px-2 py-0.5 rounded border border-white/10 focus:outline-none"
                >
                  <option value="Work">Work</option>
                  <option value="Dev">Dev</option>
                  <option value="Design">Design</option>
                  <option value="Habit">Habit</option>
                  <option value="Personal">Personal</option>
                </select>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                  className="bg-zinc-900 text-zinc-300 text-[10px] px-2 py-0.5 rounded border border-white/10 focus:outline-none"
                >
                  <option value="high">高優先</option>
                  <option value="medium">中優先</option>
                  <option value="low">低優先</option>
                </select>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-2 py-0.5 text-[11px] text-zinc-400 hover:text-white rounded"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded shadow"
                >
                  追加
                </button>
              </div>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center space-x-2 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-zinc-200 border border-white/5 transition-all text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>クイックタスクを追加</span>
          </button>
        )}
      </div>
    </div>
  );
}
