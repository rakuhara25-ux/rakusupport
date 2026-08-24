'use client';

import React, { useState, useEffect } from 'react';
import { 
  Newspaper, 
  ChevronLeft, 
  ChevronRight, 
  Pause, 
  Play, 
  ExternalLink,
  Wifi,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { NewsItem, NewsCategory } from '../types/dashboard';

interface NewsTickerProps {
  news: NewsItem[];
  lastSynced: Date;
}

export function NewsTicker({ news, lastSynced }: NewsTickerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isPaused || news.length === 0) return;

    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % news.length);
        setIsAnimating(false);
      }, 300);
    }, 6000);

    return () => clearInterval(interval);
  }, [isPaused, news.length]);

  const handleNext = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % news.length);
      setIsAnimating(false);
    }, 150);
  };

  const handlePrev = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + news.length) % news.length);
      setIsAnimating(false);
    }, 150);
  };

  const currentNews = news[currentIndex] || {
    id: 'empty',
    title: 'ニュースを読み込み中...',
    source: 'Headline',
    category: 'Tech' as NewsCategory,
    timeAgo: 'たった今',
  };

  const getCategoryBadge = (category: NewsCategory) => {
    switch (category) {
      case 'AI':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Tech':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
      case 'Design':
        return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
      case 'Economy':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30';
    }
  };

  return (
    <footer className="w-full glass-panel rounded-2xl px-5 py-2.5 border border-white/[0.08] flex items-center justify-between shadow-xl">
      {/* ニュースヘッドラインセクション */}
      <div className="flex items-center space-x-3 min-w-0 flex-1 mr-4">
        {/* アイコン & タイトル */}
        <div className="flex items-center space-x-2 flex-shrink-0 pr-3 border-r border-white/10">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Newspaper className="w-3.5 h-3.5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 hidden sm:inline">
            HEADLINES
          </span>
        </div>

        {/* ニュース本文（フェードトランジション） */}
        <div
          className={`flex items-center space-x-2.5 min-w-0 flex-1 transition-all duration-300 ${
            isAnimating ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
          }`}
        >
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border flex-shrink-0 ${getCategoryBadge(currentNews.category)}`}>
            {currentNews.category}
          </span>
          {currentNews.url ? (
            <a
              href={currentNews.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-200 truncate font-medium hover:text-indigo-300 hover:underline transition-colors cursor-pointer"
            >
              {currentNews.title}
            </a>
          ) : (
            <span className="text-xs text-zinc-200 truncate font-medium hover:text-white transition-colors cursor-pointer">
              {currentNews.title}
            </span>
          )}
          <span className="text-[10px] text-zinc-500 flex-shrink-0 font-mono hidden md:inline">
            {currentNews.source} • {currentNews.timeAgo}
          </span>
        </div>

        {/* ニュース操作ボタン */}
        <div className="flex items-center space-x-1 flex-shrink-0 bg-black/40 p-0.5 rounded-lg border border-white/5">
          <button
            onClick={handlePrev}
            className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 transition-colors"
            title="前のニュース"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 transition-colors"
            title={isPaused ? '自動送り再開' : '一時停止'}
          >
            {isPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3" />}
          </button>
          <button
            onClick={handleNext}
            className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 transition-colors"
            title="次のニュース"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* システムステータス（据え置きタブレット用インジケーター） */}
      <div className="flex items-center space-x-3 pl-3 border-l border-white/10 flex-shrink-0 text-zinc-400">
        <div className="flex items-center space-x-1.5 text-[11px] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-zinc-400 hidden lg:inline">Synced</span>
        </div>
        <div className="flex items-center space-x-1 text-[11px] text-zinc-500">
          <Wifi className="w-3.5 h-3.5 text-zinc-400" />
        </div>
      </div>
    </footer>
  );
}
