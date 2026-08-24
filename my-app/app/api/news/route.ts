import { NextResponse } from 'next/server';
import { NewsItem, NewsCategory } from '@/app/types/dashboard';

// カテゴリの自動判定
function detectCategory(title: string, description?: string): NewsCategory {
  const text = `${title} ${description || ''}`.toLowerCase();
  if (/ai|人工知能|llm|gpt|gemini|claude|ディープラーニング|機械学習/.test(text)) {
    return 'AI';
  }
  if (/株価|円安|円高|経済|決算|市場|売上|投資|買収|ビジネス/.test(text)) {
    return 'Economy';
  }
  if (/デザイン|ui|ux|フォント|アクセシビリティ|カラー|設計/.test(text)) {
    return 'Design';
  }
  if (/世界|国際|米国|欧州|中国|ウクライナ|グローバル|海外/.test(text)) {
    return 'Global';
  }
  return 'Tech';
}

// 相対時間の計算
function formatTimeAgo(dateString: string): string {
  try {
    const published = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - published.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 1) return 'たった今';
    if (diffMinutes < 60) return `${diffMinutes}分前`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}時間前`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}日前`;
  } catch {
    return '本日';
  }
}

export async function GET() {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'News API key not configured', articles: [] }, { status: 500 });
  }

  try {
    // 日本国内の主要テクノロジー/ニュースメディアから取得
    const domains = 'itmedia.co.jp,gizmodo.jp,gigazine.net,ascii.jp,cnet.com,japan.zdnet.com';
    const url = `https://newsapi.org/v2/everything?domains=${domains}&sortBy=publishedAt&pageSize=15&apiKey=${apiKey}`;

    const res = await fetch(url, {
      next: { revalidate: 600 }, // 10分間キャッシュ
      headers: {
        'User-Agent': 'Mozilla/5.0 DashboardApp/1.0',
      },
    });

    if (!res.ok) {
      // 失敗時はトップテクノロジーヘッドラインを代替試行
      const fallbackUrl = `https://newsapi.org/v2/top-headlines?category=technology&pageSize=15&apiKey=${apiKey}`;
      const fallbackRes = await fetch(fallbackUrl, { next: { revalidate: 600 } });
      if (!fallbackRes.ok) {
        throw new Error(`NewsAPI error: ${res.statusText}`);
      }
      const data = await fallbackRes.json();
      return NextResponse.json({ news: formatArticles(data.articles || []) });
    }

    const data = await res.json();
    const news = formatArticles(data.articles || []);

    return NextResponse.json({ news });
  } catch (error) {
    console.error('Failed to fetch news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news', news: [] },
      { status: 500 }
    );
  }
}

function formatArticles(articles: any[]): NewsItem[] {
  return articles
    .filter((article: any) => article.title && article.title !== '[Removed]')
    .map((article: any, index: number) => {
      // タイトルからメディア名の接尾辞を除去してスマートにする
      const cleanTitle = article.title
        .replace(/\s*[-|–—]\s*[^|–—]+$/, '')
        .trim();

      const sourceName = article.source?.name || 'News';
      const category = detectCategory(cleanTitle, article.description);
      const timeAgo = formatTimeAgo(article.publishedAt);

      return {
        id: `news-${index}-${Date.now()}`,
        title: cleanTitle,
        source: sourceName,
        category,
        timeAgo,
        url: article.url,
      };
    });
}
