'use client';

import { useState } from 'react';

export interface ActivityLogRow {
    id: number;
    module: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
    actorName: string;
    timestamp: string;
}

export function AdminLogsClient({ logs }: { logs: ActivityLogRow[] }) {
    const [search, setSearch] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');

    const modules = ['all', ...Array.from(new Set(logs.map((l) => l.module)))];

    const filtered = logs.filter((log) => {
        const matchMod = moduleFilter === 'all' || log.module === moduleFilter;
        const q = search.trim().toLowerCase();
        const matchQuery =
            !q ||
            log.summary.toLowerCase().includes(q) ||
            log.actorName.toLowerCase().includes(q) ||
            log.module.toLowerCase().includes(q) ||
            log.action.toLowerCase().includes(q);
        return matchMod && matchQuery;
    });

    return (
        <div className="ui-card overflow-hidden">
            <div className="space-y-3 border-b border-cream-300 px-5 py-4 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">Riwayat Aktivitas ({filtered.length})</h2>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari aktivitas, admin, atau entitas..."
                        className="ui-input w-full sm:max-w-xs"
                    />
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                        {modules.map((mod) => (
                            <button
                                key={mod}
                                type="button"
                                onClick={() => setModuleFilter(mod)}
                                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${
                                    moduleFilter === mod
                                        ? 'bg-crimson-700 text-white'
                                        : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                }`}
                            >
                                {mod === 'all' ? 'Semua' : mod}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="px-5 py-10 text-center text-xs text-cocoa-500">Tidak ada catatan aktivitas yang cocok.</div>
            ) : (
                <div className="divide-y divide-cream-300 dark:divide-zinc-800">
                    {filtered.map((log) => (
                        <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-crimson-700 dark:bg-zinc-800 dark:text-crimson-300">
                                        {log.module}
                                    </span>
                                    <span className="text-xs font-medium text-cocoa-900 dark:text-zinc-100">{log.summary}</span>
                                </div>
                                <div className="mt-0.5 text-[11px] text-cocoa-500 dark:text-zinc-400">
                                    {log.actorName} | {log.action} ({log.entityType} #{log.entityId})
                                </div>
                            </div>
                            <div className="shrink-0 text-[11px] text-cocoa-500 tabular-nums dark:text-zinc-400">
                                {log.timestamp}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
