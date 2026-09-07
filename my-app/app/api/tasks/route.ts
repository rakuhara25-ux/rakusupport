import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { TaskItem, TaskCategory, TaskPriority } from '@/app/types/dashboard';

export const dynamic = 'force-dynamic';

function categorizeTask(title = '', notes = ''): TaskCategory {
  const text = `${title} ${notes}`.toLowerCase();
  if (text.includes('code') || text.includes('pr') || text.includes('api') || text.includes('開発') || text.includes('実装') || text.includes('バグ') || text.includes('test')) {
    return 'Dev';
  }
  if (text.includes('デザイン') || text.includes('figma') || text.includes('ui') || text.includes('ux') || text.includes('ロゴ')) {
    return 'Design';
  }
  if (text.includes('習慣') || text.includes('水') || text.includes('運動') || text.includes('筋トレ') || text.includes('ストレッチ') || text.includes('読書') || text.includes('日記')) {
    return 'Habit';
  }
  if (text.includes('買い物') || text.includes('掃除') || text.includes('洗濯') || text.includes('家事') || text.includes('旅行') || text.includes('個人')) {
    return 'Personal';
  }
  return 'Work';
}

function determinePriority(title = '', notes = ''): TaskPriority {
  const text = `${title} ${notes}`.toLowerCase();
  if (text.includes('至急') || text.includes('urgent') || text.includes('重要') || text.includes('最優先') || text.includes('必須') || text.includes('asap')) {
    return 'high';
  }
  if (text.includes('今日中') || text.includes('mtg') || text.includes('確認') || text.includes('レビュー')) {
    return 'medium';
  }
  return 'low';
}

function formatDueTime(dueIso?: string): string | undefined {
  if (!dueIso) return undefined;
  const d = new Date(dueIso);
  if (isNaN(d.getTime())) return undefined;
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.accessToken) {
      return NextResponse.json(
        { authenticated: false, message: 'Google未連携', tasks: [] },
        { status: 200 }
      );
    }

    // 1. 全タスクリストの取得
    const listsRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    });

    if (!listsRes.ok) {
      const errText = await listsRes.text();
      console.error('[Google Tasks] Tasklists API Error:', listsRes.status, errText);
      return NextResponse.json(
        { authenticated: true, error: `Google Tasks API Error (${listsRes.status}): ${errText}`, tasks: [] },
        { status: listsRes.status }
      );
    }

    const listsData = await listsRes.json();
    const taskLists = listsData.items || [{ id: '@default', title: 'Default' }];

    // 2. 各タスクリストからタスクを並行取得
    const allTasksArrays = await Promise.all(
      taskLists.map(async (list: any) => {
        try {
          const tasksUrl = new URL(`https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(list.id)}/tasks`);
          tasksUrl.searchParams.set('showCompleted', 'true');
          tasksUrl.searchParams.set('showHidden', 'true');
          tasksUrl.searchParams.set('maxResults', '100');

          const res = await fetch(tasksUrl.toString(), {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
            cache: 'no-store',
          });

          if (!res.ok) {
            console.warn(`[Google Tasks] List ${list.id} fetch failed:`, res.status);
            return [];
          }

          const data = await res.json();
          return (data.items || []).map((item: any) => ({ ...item, listTitle: list.title }));
        } catch (e) {
          console.error(`[Google Tasks] List ${list.id} error:`, e);
          return [];
        }
      })
    );

    const rawItems = allTasksArrays.flat();
    console.log(`[Google Tasks] Fetched ${rawItems.length} total tasks across ${taskLists.length} lists`);

    const formattedTasks: TaskItem[] = rawItems
      .filter((item: any) => item.title && item.title.trim() !== '' && !item.deleted)
      .map((item: any) => {
        const title = item.title;
        const notes = item.notes || '';
        const completed = item.status === 'completed';
        const category = categorizeTask(title, notes);
        const priority = determinePriority(title, notes);
        const dueTime = formatDueTime(item.due);

        return {
          id: item.id,
          title,
          category,
          priority,
          completed,
          dueTime,
          dueDate: item.due || undefined,
        };
      });

    return NextResponse.json({
      authenticated: true,
      user: session.user,
      tasks: formattedTasks,
    });
  } catch (error) {
    console.error('[Google Tasks] Internal Server Error:', error);
    return NextResponse.json(
      { authenticated: false, error: 'Internal Server Error', tasks: [] },
      { status: 500 }
    );
  }
}
