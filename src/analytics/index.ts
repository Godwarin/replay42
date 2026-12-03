import type { WatchRecord, SearchRecord } from '../data/types';

export type RankedItem = { key: string; label: string; count: number; approximate: boolean };
export type DayActivity = { date: string; count: number };
export type YearSummary = {
  year: number;
  totalWatches: number;
  totalSearches: number;
  uniqueVideos: number;
  identifiableVideoWatches: number;
  uniqueChannels: number;
  identifiableChannelWatches: number;
  channelCountsApproximate: boolean;
  topChannels: RankedItem[];
  topVideos: RankedItem[];
  videoOfYear: (RankedItem & { channel?: string }) | null;
  topSearches: RankedItem[];
  firstWatch: WatchRecord | null;
  lastWatch: WatchRecord | null;
  busiestDay: DayActivity | null;
  longestStreak: { days: number; start: string; end: string } | null;
  activeDays: number;
  averagePerActiveDay: number | null;
  hours: number[];
  weekdays: number[]; // Sunday = 0, as in Date.getDay()
  months: number[]; // January = 0
  monthlySearches: number[];
  activityByDay: DayActivity[];
  newChannels: RankedItem[];
  newChannelCount: number;
  yearTotals: { year: number; watches: number; searches: number }[];
  halfYearLeaders: (RankedItem | null)[];
  previousYear: { year: number; watches: number; searches: number } | null;
};

function dateOf(value: string): Date | null {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d : null;
}
function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function ordinal(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}
function videoKey(r: WatchRecord): string | undefined { return r.videoId || r.videoUrl || undefined; }
function channelUrlKey(r: WatchRecord): string | undefined {
  if (r.channelId) return r.channelId;
  if (!r.channelUrl) return undefined;
  try {
    const url = new URL(r.channelUrl);
    const match = /^\/channel\/([^/]+)\/?$/.exec(url.pathname);
    return match ? match[1] : r.channelUrl;
  } catch { return r.channelUrl; }
}
function channelName(r: WatchRecord): string | undefined {
  const name = r.channel?.normalize('NFKC').trim().replace(/\s+/g, ' ');
  return name || undefined;
}
function rank(items: Map<string, RankedItem>): RankedItem[] {
  return Array.from(items.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
function increment(map: Map<string, RankedItem>, key: string, label: string, approximate = false): void {
  const item = map.get(key);
  if (item) { item.count++; item.approximate ||= approximate; if (item.label === item.key && label !== key) item.label = label; }
  else map.set(key, { key, label, count: 1, approximate });
}

/** Years are grouped by the user's current local time zone, not the timestamp's original zone. */
export function availableYears(watches: WatchRecord[], searches: SearchRecord[]): number[] {
  const years = new Set<number>();
  for (const record of watches) {
    const d = dateOf(record.timestamp);
    if (d) years.add(d.getFullYear());
  }
  for (const record of searches) {
    const d = dateOf(record.timestamp);
    if (d) years.add(d.getFullYear());
  }
  return [...years].sort((a, b) => b - a);
}

export function analyzeYear(watches: WatchRecord[], searches: SearchRecord[], year: number): YearSummary {
  const inYear: { record: WatchRecord; date: Date }[] = [];
  const searchInYear: { record: SearchRecord; date: Date }[] = [];
  let previousWatches = 0, previousSearches = 0;
  const totals = new Map<number, {year:number; watches:number; searches:number}>();
  const countForYear = (date: Date, field: 'watches' | 'searches') => {
    const number = date.getFullYear();
    const total = totals.get(number) ?? {year:number, watches:0, searches:0};
    total[field]++;
    totals.set(number, total);
  };
  const allChannelFirst = new Map<string, number>();
  // Match a name-only record to a URL only when the available history has one
  // URL for that name. Name matching remains approximate even in that case.
  const namedUrls = new Map<string, Set<string>>();
  for (const record of watches) {
    if (!dateOf(record.timestamp)) continue;
    const key = channelUrlKey(record);
    const name = channelName(record)?.toLowerCase();
    if (!key || !name) continue;
    const urls = namedUrls.get(name) ?? new Set<string>();
    urls.add(key);
    namedUrls.set(name, urls);
  }
  function channelIdentity(record: WatchRecord): { key: string; label: string; approximate: boolean } | undefined {
    const name = channelName(record);
    const url = channelUrlKey(record);
    if (url) return {key: url, label: name || url, approximate: false};
    if (!name) return undefined;
    const matches = namedUrls.get(name.toLowerCase());
    const match = matches?.size === 1 ? matches.values().next().value : undefined;
    return {key: match || `name:${name.toLowerCase()}`, label: name, approximate: true};
  }
  for (const record of watches) {
    const date = dateOf(record.timestamp);
    if (!date) continue;
    countForYear(date, 'watches');
    const channel = channelIdentity(record);
    if (channel) allChannelFirst.set(channel.key, Math.min(allChannelFirst.get(channel.key) ?? Infinity, date.getTime()));
    if (date.getFullYear() === year) inYear.push({ record, date });
    else if (date.getFullYear() === year - 1) previousWatches++;
  }
  for (const record of searches) {
    const date = dateOf(record.timestamp);
    if (!date) continue;
    countForYear(date, 'searches');
    if (date.getFullYear() === year) searchInYear.push({ record, date });
    else if (date.getFullYear() === year - 1) previousSearches++;
  }
  const channels = new Map<string, RankedItem>(), videos = new Map<string, RankedItem>();
  const videoChannels = new Map<string, string>();
  const halfYearChannels = [new Map<string, RankedItem>(), new Map<string, RankedItem>()];
  const newChannels = new Map<string, RankedItem>(), terms = new Map<string, RankedItem>();
  const days = new Map<string, number>();
  const hours = Array<number>(24).fill(0), weekdays = Array<number>(7).fill(0), months = Array<number>(12).fill(0);
  const monthlySearches = Array<number>(12).fill(0);
  let identifiableVideoWatches = 0, identifiableChannelWatches = 0;
  let channelCountsApproximate = false;
  let first: typeof inYear[number] | undefined;
  let last: typeof inYear[number] | undefined;
  for (const {record, date} of inYear) {
    if (!first || date < first.date) first = {record, date};
    if (!last || date >= last.date) last = {record, date};
    const day = dayKey(date);
    days.set(day, (days.get(day) ?? 0) + 1);
    hours[date.getHours()]++; weekdays[date.getDay()]++; months[date.getMonth()]++;
    const vid = videoKey(record);
    if (vid) {
      identifiableVideoWatches++;
      increment(videos, vid, record.title || vid);
      const name = channelName(record);
      if (name) videoChannels.set(vid, name);
    }
    const channel = channelIdentity(record);
    if (channel) {
      identifiableChannelWatches++;
      channelCountsApproximate ||= channel.approximate;
      increment(channels, channel.key, channel.label, channel.approximate);
      increment(halfYearChannels[date.getMonth() < 6 ? 0 : 1], channel.key, channel.label, channel.approximate);
      if (new Date(allChannelFirst.get(channel.key)!).getFullYear() === year) increment(newChannels, channel.key, channel.label, channel.approximate);
    }
  }
  for (const {record, date} of searchInYear) {
    monthlySearches[date.getMonth()]++;
    const query = record.query?.trim();
    if (query) increment(terms, query.toLocaleLowerCase(), query);
  }
  const activityByDay = Array.from(days, ([date, count]) => ({date, count})).sort((a,b) => a.date.localeCompare(b.date));
  const busiestDay = activityByDay.reduce<DayActivity | null>((best, day) => !best || day.count > best.count ? day : best, null);
  let longestStreak: YearSummary['longestStreak'] = null;
  let start = '', previous = -Infinity, length = 0;
  for (const day of activityByDay) {
    const n = ordinal(day.date);
    if (n !== previous + 1) { start = day.date; length = 0; }
    length++; previous = n;
    if (!longestStreak || length > longestStreak.days) longestStreak = {days: length, start, end: day.date};
  }
  const rankedVideos = rank(videos);
  const leader = rankedVideos[0];
  return {
    year, totalWatches: inYear.length, totalSearches: searchInYear.length,
    uniqueVideos: videos.size, identifiableVideoWatches,
    uniqueChannels: channels.size, identifiableChannelWatches, channelCountsApproximate,
    topChannels: rank(channels).slice(0, 10), topVideos: rankedVideos.slice(0, 10),
    videoOfYear: leader ? { ...leader, channel: videoChannels.get(leader.key) } : null,
    topSearches: rank(terms).slice(0, 10),
    firstWatch: first?.record ?? null, lastWatch: last?.record ?? null,
    busiestDay, longestStreak, activeDays: days.size,
    averagePerActiveDay: days.size ? inYear.length / days.size : null,
    hours, weekdays, months, monthlySearches, activityByDay, newChannels: rank(newChannels).slice(0, 10),
    newChannelCount: newChannels.size,
    yearTotals: [...totals.values()].sort((a, b) => a.year - b.year),
    halfYearLeaders: halfYearChannels.map(group => rank(group)[0] ?? null),
    previousYear: previousWatches || previousSearches ? {year: year - 1, watches: previousWatches, searches: previousSearches} : null,
  };
}
