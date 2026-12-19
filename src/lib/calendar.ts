export interface CalendarEventInput {
    uid: string;
    title: string;
    eventName: string;
    eventDate: string;
    startTime: string;
    endTime?: string | null;
    venueName: string;
    venueAddress: string;
    url?: string;
}

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

function formatUtcStamp(date: Date): string {
    return (
        String(date.getUTCFullYear()) +
        pad2(date.getUTCMonth() + 1) +
        pad2(date.getUTCDate()) +
        'T' +
        pad2(date.getUTCHours()) +
        pad2(date.getUTCMinutes()) +
        pad2(date.getUTCSeconds()) +
        'Z'
    );
}

function parseWibDateTime(dateStr: string, timeStr: string): Date {
    const cleanDate = dateStr.slice(0, 10);
    const parts = timeStr.slice(0, 5).split(':');
    const hour = pad2(Number(parts[0]) || 9);
    const minute = pad2(Number(parts[1]) || 0);
    return new Date(`${cleanDate}T${hour}:${minute}:00+07:00`);
}

function resolveEventRange(input: CalendarEventInput): { start: Date; end: Date } {
    const start = parseWibDateTime(input.eventDate, input.startTime);
    if (input.endTime && input.endTime.trim() !== '') {
        const end = parseWibDateTime(input.eventDate, input.endTime);
        if (end.getTime() > start.getTime()) {
            return { start, end };
        }
    }
    return { start, end: new Date(start.getTime() + 2 * 60 * 60 * 1000) };
}

function escapeIcsText(value: string): string {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/\r?\n/g, '\\n')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,');
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string {
    const { start, end } = resolveEventRange(input);
    const summary = `${input.eventName} - ${input.title}`;
    const location = [input.venueName, input.venueAddress].filter(Boolean).join(', ');
    const details = input.url
        ? `Undangan ${input.title}\n${input.url}`
        : `Undangan ${input.title}`;

    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: summary,
        dates: `${formatUtcStamp(start)}/${formatUtcStamp(end)}`,
        details,
        location,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(input: CalendarEventInput): string {
    const { start, end } = resolveEventRange(input);
    const summary = escapeIcsText(`${input.eventName} - ${input.title}`);
    const location = escapeIcsText([input.venueName, input.venueAddress].filter(Boolean).join(', '));
    const description = escapeIcsText(
        input.url ? `Undangan ${input.title}\n${input.url}` : `Undangan ${input.title}`,
    );
    const nowStamp = formatUtcStamp(new Date());
    const uid = escapeIcsText(input.uid);

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Cerita Hari Ini//Undangan Online//ID',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${formatUtcStamp(start)}`,
        `DTEND:${formatUtcStamp(end)}`,
        `SUMMARY:${summary}`,
        `LOCATION:${location}`,
        `DESCRIPTION:${description}`,
        ...(input.url ? [`URL:${input.url}`] : []),
        'BEGIN:VALARM',
        'TRIGGER:-P1D',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`Pengingat besok: ${input.eventName} - ${input.title}`)}`,
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
        '',
    ].join('\r\n');
}

export interface MonthCalendarData {
    year: number;
    monthIndex: number;
    monthLabel: string;
    eventDay: number;
    leadingEmpty: number;
    days: number[];
}

export function buildMonthGrid(dateStr: string): MonthCalendarData | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const eventDay = Number(match[3]);
    if (monthIndex < 0 || monthIndex > 11 || eventDay < 1 || eventDay > 31) {
        return null;
    }
    const first = new Date(Date.UTC(year, monthIndex, 1));
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    if (eventDay > daysInMonth) {
        return null;
    }
    const leadingEmpty = (first.getUTCDay() + 6) % 7;
    const monthLabel = new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(first);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    return { year, monthIndex, monthLabel, eventDay, leadingEmpty, days };
}
