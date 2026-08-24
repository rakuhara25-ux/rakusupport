'use client';

import React, { useState } from 'react';
import { X, Sliders, Moon, Sun, User, RefreshCw, Check, Sparkles } from 'lucide-react';
import { DashboardSettings } from '../types/dashboard';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: DashboardSettings;
  onSaveSettings: (newSettings: DashboardSettings) => void;
  onResetMockData: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onResetMockData,
}: SettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<DashboardSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(localSettings);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-md glass-panel rounded-2xl border border-white/10 p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* モーダルヘッダー */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                ダッシュボード設定
              </h2>
              <p className="text-xs text-zinc-400">タブレット常設表示のカスタマイズ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 設定フォーム */}
        <form onSubmit={handleSave} className="space-y-4">
          {/* 活動終了リミット時刻 */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center justify-between">
              <span>本日の活動リミット時刻</span>
              <span className="text-[11px] font-mono text-indigo-400">
                {localSettings.limitTargetHour === 24
                  ? '24:00 (00:00)'
                  : localSettings.limitTargetHour === 25
                  ? '翌 01:00'
                  : `${localSettings.limitTargetHour}:00`}
              </span>
            </label>
            <select
              value={localSettings.limitTargetHour}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  limitTargetHour: Number(e.target.value),
                })
              }
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
            >
              <option value={21}>21:00 (午後9時)</option>
              <option value={22}>22:00 (午後10時)</option>
              <option value={23}>23:00 (午後11時)</option>
              <option value={24}>24:00 (深夜0時 / デフォルト)</option>
              <option value={25}>翌01:00 (深夜1時)</option>
              <option value={26}>翌02:00 (深夜2時)</option>
            </select>
            <p className="text-[10px] text-zinc-500 mt-1">
              ※ 大型タイマーがこの時刻までの残り時間をリアルタイムにカウントダウンします。
            </p>
          </div>

          {/* ユーザー名 */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              ダッシュボード所有者名
            </label>
            <input
              type="text"
              value={localSettings.userName}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, userName: e.target.value })
              }
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              placeholder="例: Raku"
            />
          </div>

          {/* 天気予報の地域 */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              天気予報の地域 (都市名)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={['Ishikawa', 'Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kyoto', 'Sendai', 'Okinawa'].includes(localSettings.weatherCity) ? localSettings.weatherCity : 'custom'}
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    setLocalSettings({ ...localSettings, weatherCity: e.target.value });
                  }
                }}
                className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Ishikawa">石川 / 金沢 (Ishikawa)</option>
                <option value="Tokyo">東京 (Tokyo)</option>
                <option value="Yokohama">横浜 (Yokohama)</option>
                <option value="Osaka">大阪 (Osaka)</option>
                <option value="Nagoya">名古屋 (Nagoya)</option>
                <option value="Kyoto">京都 (Kyoto)</option>
                <option value="Fukuoka">福岡 (Fukuoka)</option>
                <option value="Sapporo">札幌 (Sapporo)</option>
                <option value="Sendai">仙台 (Sendai)</option>
                <option value="Okinawa">沖縄 (Okinawa)</option>
                <option value="custom">その他 (直接指定)</option>
              </select>
              <input
                type="text"
                value={localSettings.weatherCity}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, weatherCity: e.target.value })
                }
                className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="例: Shibuya, Tokyo"
              />
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">
              ※ OpenWeatherMapで検索可能な都市名（ローマ字/英語）
            </p>
          </div>


          {/* モックデータリセット */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-zinc-300">モックデータ初期化</span>
              <p className="text-[10px] text-zinc-500">タスク・スケジュールの初期状態を再生成</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetMockData();
                alert('モックデータを初期状態にリセットしました');
              }}
              className="px-2.5 py-1 text-xs text-zinc-300 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 flex items-center space-x-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>リセット</span>
            </button>
          </div>

          {/* 保存ボタン */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white rounded-xl"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition-all"
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>保存完了</span>
                </>
              ) : (
                <span>設定を保存</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
