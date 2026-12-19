import { buildMonthGrid } from '@/lib/calendar';

interface EventDateCalendarProps {
    eventDate: string | null | undefined;
    layoutStyle: string;
    eventLabel?: string;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getCalendarThemeClasses(layoutStyle: string): {
    shell: string;
    headerWrap: string;
    eyebrow: string;
    monthTitle: string;
    weekday: string;
    dayIdle: string;
    dayActive: string;
    footer: string;
} {
    if (layoutStyle === 'newspaper') {
        return {
            shell: 'border-2 border-black bg-white p-4 text-black',
            headerWrap: 'mb-3 flex items-center justify-between border-b-2 border-black pb-2',
            eyebrow: 'text-[9px] font-bold uppercase tracking-[0.18em]',
            monthTitle: 'text-sm font-bold uppercase tracking-wide',
            weekday: 'border-b border-black pb-1 text-[10px] font-bold uppercase',
            dayIdle: 'text-[11px] font-medium text-black',
            dayActive: 'border-2 border-black bg-black text-[11px] font-bold text-white',
            footer: 'mt-2.5 border-t border-black pt-2 text-center text-[10px] font-bold uppercase tracking-wider',
        };
    }

    if (layoutStyle === 'netflix') {
        return {
            shell: 'rounded-2xl border border-white/10 bg-[#141414]/90 p-4 text-white backdrop-blur-md',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-white/10 pb-2.5',
            eyebrow: 'text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e50914]',
            monthTitle: 'text-sm font-semibold capitalize text-white',
            weekday: 'pb-1.5 text-[10px] font-medium text-white/50',
            dayIdle: 'text-[11px] text-white/75',
            dayActive: 'rounded-full bg-[#e50914] text-[11px] font-bold text-white ring-2 ring-[#e50914]/45',
            footer: 'mt-3 text-center text-[10px] font-medium text-white/60',
        };
    }

    if (layoutStyle === 'spotify') {
        return {
            shell: 'rounded-2xl border border-white/10 bg-[#181818]/92 p-4 text-white backdrop-blur-md',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-white/10 pb-2.5',
            eyebrow: 'text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1db954]',
            monthTitle: 'text-sm font-semibold capitalize text-white',
            weekday: 'pb-1.5 text-[10px] font-medium text-white/50',
            dayIdle: 'text-[11px] text-white/75',
            dayActive: 'rounded-full bg-[#1db954] text-[11px] font-bold text-[#08150c] ring-2 ring-[#1db954]/40',
            footer: 'mt-3 text-center text-[10px] font-medium text-white/60',
        };
    }

    if (layoutStyle === 'boarding_pass') {
        return {
            shell: 'overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white p-4 text-[#142238] shadow-sm',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-dashed border-[#cbd5e1] pb-2.5',
            eyebrow: 'text-[10px] font-semibold uppercase tracking-[0.18em] text-[#851b2b]',
            monthTitle: 'text-sm font-bold uppercase tracking-wide text-[#142238]',
            weekday: 'pb-1.5 text-[10px] font-semibold uppercase text-[#64748b]',
            dayIdle: 'text-[11px] text-[#334155]',
            dayActive: 'rounded-lg bg-[#851b2b] text-[11px] font-bold text-white shadow-sm',
            footer: 'mt-3 border-t border-dashed border-[#cbd5e1] pt-2 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748b]',
        };
    }

    if (layoutStyle === 'retro') {
        return {
            shell: 'rounded-xl border-2 border-[#2b2d42] bg-[#fff6e0] p-4 text-[#2b2d42] shadow-sm',
            headerWrap: 'mb-3 flex items-center justify-between border-b-2 border-[#2b2d42]/20 pb-2',
            eyebrow: 'text-[10px] font-bold uppercase tracking-[0.14em] text-[#e4572e]',
            monthTitle: 'text-sm font-bold capitalize text-[#2b2d42]',
            weekday: 'pb-1.5 text-[10px] font-bold uppercase text-[#5a5d78]',
            dayIdle: 'text-[11px] font-medium text-[#2b2d42]/80',
            dayActive: 'rounded-full border-2 border-[#e4572e] bg-[#f2a900] text-[11px] font-bold text-[#2b2d42]',
            footer: 'mt-3 text-center text-[10px] font-semibold text-[#1f7a72]',
        };
    }

    if (layoutStyle === 'mono') {
        return {
            shell: 'border-y border-black bg-white px-2 py-4 text-[#0a0a0a]',
            headerWrap: 'mb-3 flex items-baseline justify-between border-b border-black/15 pb-2',
            eyebrow: 'text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500',
            monthTitle: 'text-sm font-semibold capitalize text-[#0a0a0a]',
            weekday: 'pb-1.5 text-[10px] font-medium uppercase text-zinc-400',
            dayIdle: 'text-[11px] text-zinc-700',
            dayActive: 'rounded-full border-2 border-[#0a0a0a] text-[11px] font-bold text-[#0a0a0a]',
            footer: 'mt-3 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500',
        };
    }

    if (layoutStyle === 'rose_garden') {
        return {
            shell: 'rounded-3xl border border-[#f4cdd5] bg-[#fff7f8]/95 p-4 text-[#3a1620] shadow-sm',
            headerWrap: 'mb-3 flex flex-col items-center gap-0.5 border-b border-[#f4cdd5] pb-2.5 text-center',
            eyebrow: 'text-[10px] font-medium uppercase tracking-[0.18em] text-[#b3294e]',
            monthTitle: 'text-base font-semibold capitalize text-[#3a1620]',
            weekday: 'pb-1.5 text-[10px] font-medium text-[#8a5360]',
            dayIdle: 'text-[11px] text-[#5c2b37]',
            dayActive: 'rounded-full border-2 border-[#b3294e] bg-[#b3294e]/12 text-[11px] font-bold text-[#b3294e] ring-2 ring-[#f4cdd5]',
            footer: 'mt-3 text-center text-[10px] font-medium text-[#8a5360]',
        };
    }

    if (layoutStyle === 'ocean') {
        return {
            shell: 'rounded-3xl border border-[#9fd5ea] bg-white/92 p-4 text-[#075a77] shadow-sm backdrop-blur-md',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-[#cfeaf5] pb-2.5',
            eyebrow: 'text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0a7ea4]',
            monthTitle: 'text-sm font-semibold capitalize text-[#075a77]',
            weekday: 'pb-1.5 text-[10px] font-medium text-[#4d8fa8]',
            dayIdle: 'text-[11px] text-[#1c647e]',
            dayActive: 'rounded-full border-2 border-[#0a7ea4] bg-[#0a7ea4] text-[11px] font-bold text-white ring-2 ring-[#9fd5ea]',
            footer: 'mt-3 text-center text-[10px] font-medium text-[#4d8fa8]',
        };
    }

    if (layoutStyle === 'red_black') {
        return {
            shell: 'rounded-2xl border border-[#e11d2e]/35 bg-[#0f0f12]/95 p-4 text-white backdrop-blur-md',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-white/10 pb-2.5',
            eyebrow: 'text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e11d2e]',
            monthTitle: 'text-sm font-semibold capitalize text-white',
            weekday: 'pb-1.5 text-[10px] font-medium text-white/50',
            dayIdle: 'text-[11px] text-white/75',
            dayActive: 'rounded-full border-2 border-[#e11d2e] bg-[#e11d2e]/20 text-[11px] font-bold text-white',
            footer: 'mt-3 text-center text-[10px] font-medium text-[#e11d2e]/90',
        };
    }

    if (layoutStyle === 'photobooth') {
        return {
            shell: 'rounded-lg border border-zinc-200 bg-white p-3.5 text-[#18181b] shadow-md',
            headerWrap: 'mb-3 flex items-center justify-between border-b border-dashed border-zinc-300 pb-2',
            eyebrow: 'text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-500',
            monthTitle: 'text-sm font-semibold capitalize text-[#18181b]',
            weekday: 'pb-1.5 text-[10px] font-medium text-zinc-500',
            dayIdle: 'text-[11px] text-zinc-700',
            dayActive: 'rounded-full border-2 border-crimson-700 text-[11px] font-bold text-crimson-700 ring-2 ring-crimson-700/15',
            footer: 'mt-3 text-center text-[10px] font-medium text-zinc-500',
        };
    }

    return {
        shell: 'inv-surface rounded-2xl border inv-border p-4 shadow-sm',
        headerWrap: 'mb-3 flex items-center justify-between border-b inv-border pb-2.5',
        eyebrow: 'inv-accent-text text-[10px] font-semibold uppercase tracking-[0.16em]',
        monthTitle: 'text-sm font-semibold capitalize',
        weekday: 'inv-muted pb-1.5 text-[10px] font-medium',
        dayIdle: 'text-[11px] opacity-80',
        dayActive: 'inv-accent-btn rounded-full text-[11px] font-bold ring-2 ring-current/25',
        footer: 'inv-muted mt-3 text-center text-[10px] font-medium',
    };
}

export function EventDateCalendar({
    eventDate,
    layoutStyle,
    eventLabel,
}: EventDateCalendarProps) {
    if (!eventDate) {
        return null;
    }
    const cal = buildMonthGrid(eventDate);
    if (!cal) {
        return null;
    }
    const cls = getCalendarThemeClasses(layoutStyle);
    const eyebrowText =
        eventLabel ||
        (layoutStyle === 'netflix'
            ? 'Tayang Perdana'
            : layoutStyle === 'boarding_pass'
              ? 'Departure Date'
              : 'Tandai Tanggal');

    return (
        <div className={cls.shell}>
            <div className={cls.headerWrap}>
                <span className={cls.eyebrow}>{eyebrowText}</span>
                <span className={cls.monthTitle}>{cal.monthLabel}</span>
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
                {WEEKDAYS.map((day) => (
                    <div key={day} className={cls.weekday}>
                        {day}
                    </div>
                ))}

                {Array.from({ length: cal.leadingEmpty }, (_, i) => (
                    <div key={`empty-${i}`} className="h-7" aria-hidden="true" />
                ))}

                {cal.days.map((day) => {
                    const isEvent = day === cal.eventDay;
                    return (
                        <div key={day} className="flex h-7 items-center justify-center">
                            <span
                                aria-current={isEvent ? 'date' : undefined}
                                className={`inline-flex h-7 w-7 items-center justify-center tabular-nums ${
                                    isEvent ? cls.dayActive : cls.dayIdle
                                }`}
                            >
                                {day}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className={cls.footer}>
                Tanggal {cal.eventDay} {cal.monthLabel}
            </div>
        </div>
    );
}
