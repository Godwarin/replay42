import type { ImportResult, WatchRecord, SearchRecord, SkippedEntries } from './types';

const MAX_RECORDS = 300_000;
const MAX_TEXT = 2_000;
const empty = (): ImportResult & { skippedEntries: SkippedEntries } => ({ watches: [], searches: [], warnings: [], ads: [], communityCount: 0, otherCount: 0, skippedEntries: { invalidTime: 0, unsupportedActivity: 0 } });
const clean = (x: unknown): string => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_TEXT) : '';
// Links can also appear in likes, comments, and playlist activities. Only count
// events with a recognizable activity label; unknown labels are not guessed.
const WATCH_LABEL = /^(?:watched(?:\s+(?:video|a video))?|просмотрено(?:\s+видео)?|просмотр|просмотрел(?:а)?|переглянуто(?:\s+відео)?|переглянутий|(?:ви\s+)?(?:переглянув|переглянула|переглянули|переглядали|дивилися|дивились)(?:\s+відео)?|гледахте(?:\s+видеоклип)?|гледано|гледал(?:а)? си|visto|has visto|visualizzato|angesehen|regardé)\s*[:：]?\s+/i;
const SEARCH_LABEL = /^(?:searched for|search for|вы искали|выполнен поиск|поиск|запрос|(?:ви\s+)?(?:шукав|шукала|шукали)|(?:виконано\s+)?пошук|търсихте|търсене(?: на| за)?|търсил(?:а)? си|buscaste|búsqueda|has buscado|recherche|gesucht nach)\s*[:：]?\s+/i;
// Details are activity metadata supplied by Takeout, not the video title.
const AD_DETAILS = /(?:из рекламы google|рекламы google|from google ads?|via google ads?|google ads|з реклами google|із реклами google|від реклами google|из реклама на google|от google ads|de anuncios de google|publicidad de google|depuis google ads|annonces google|google-anzeigen|google-werbung|annunci google|google 광고|google 広告|google广告|google 廣告)/i;
const COMMUNITY = /(?:youtube\.com\/(?:post|channel\/[^/]+\/community)|youtu\.be\/post\/)/i;

const localizedMonths = Object.entries({
  'января':'Jan','янв.':'Jan','січня':'Jan','січ.':'Jan','enero':'Jan','ene':'Jan','януари':'Jan',
  'февраля':'Feb','февр.':'Feb','лютого':'Feb','лют.':'Feb','febrero':'Feb','февруари':'Feb',
  'марта':'Mar','март':'Mar','березня':'Mar','бер.':'Mar','marzo':'Mar',
  'апреля':'Apr','апр.':'Apr','квітня':'Apr','квіт.':'Apr','abril':'Apr','abr':'Apr','април':'Apr',
  'мая':'May','травня':'May','трав.':'May','mayo':'May','май':'May',
  'июня':'Jun','июн.':'Jun','червня':'Jun','черв.':'Jun','junio':'Jun','юни':'Jun',
  'июля':'Jul','июл.':'Jul','липня':'Jul','лип.':'Jul','julio':'Jul','юли':'Jul',
  'августа':'Aug','авг.':'Aug','серпня':'Aug','серп.':'Aug','agosto':'Aug','ago':'Aug','август':'Aug',
  'сентября':'Sep','сент.':'Sep','вересня':'Sep','вер.':'Sep','septiembre':'Sep','sept':'Sep','set':'Sep','септември':'Sep',
  'октября':'Oct','окт.':'Oct','жовтня':'Oct','жовт.':'Oct','octubre':'Oct','октомври':'Oct',
  'ноября':'Nov','нояб.':'Nov','листопада':'Nov','лист.':'Nov','noviembre':'Nov','ноември':'Nov',
  'декабря':'Dec','дек.':'Dec','грудня':'Dec','груд.':'Dec','diciembre':'Dec','dic':'Dec','декември':'Dec'
}).sort((a,b) => b[0].length - a[0].length);

/** Only canonical video/channel links are kept; arbitrary links are discarded. */
function youtubeUrl(raw: unknown, kind: 'watch' | 'channel' | 'search'): { url: string; id?: string; query?: string } | undefined {
  try {
    const u = new URL(clean(raw));
    const host = u.hostname.toLowerCase();
    if (u.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host) || u.username || u.password || u.port) return;
    if (kind === 'watch') {
      const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(?:shorts|live)\/([^/]+)/.exec(u.pathname)?.[1];
      if (!id || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return;
      return { id, url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}` };
    }
    if (kind === 'search') {
      if (u.pathname !== '/results') return;
      const query = clean(u.searchParams.get('search_query'));
      return query ? { url: '', query } : undefined;
    }
    if (!/^\/(?:channel|user|c)\/[\w-]+\/?$/.test(u.pathname) && !/^\/@[\w.\-]+\/?$/.test(u.pathname)) return;
    const path = u.pathname.replace(/\/$/, '');
    return { url: `https://www.youtube.com${path}`, id: path.startsWith('/channel/') ? path.slice(9) : undefined };
  } catch { return; }
}

function date(value: unknown): string | undefined {
  const text = clean(value);
  if (!text) return;
  if (!/^(?:\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(text)) return;
  let ms = Date.parse(text);
  if (!Number.isFinite(ms)) {
    // Takeout HTML commonly uses localized month names; UTC/explicit offset is preserved.
    let normalized = text.toLowerCase().replace(/\s(?:г|р)\./g, '').replace(/\bde\b/g, ' ');
    for (const [k,v] of localizedMonths) {
      if (normalized.includes(k)) { normalized = normalized.replace(k, v); break; }
    }
    ms = Date.parse(normalized);
  }
  return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
}

type ParsedEvent = { kind: 'watch' | 'ad'; record: WatchRecord } | { kind: 'search'; record: SearchRecord } | { kind: 'community' | 'other' };

function fromObject(item: unknown): ParsedEvent | undefined {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return;
  const obj = item as Record<string, unknown>;
  const timestamp = date(obj.time);
  if (!timestamp) return;
  const title = clean(obj.title);
  const search = youtubeUrl(obj.titleUrl, 'search');
  if (search?.query && SEARCH_LABEL.test(title)) return { kind:'search', record:{ timestamp, query: search.query } };
  const video = youtubeUrl(obj.titleUrl, 'watch');
  if (COMMUNITY.test(clean(obj.titleUrl))) return {kind:'community'};
  if (!WATCH_LABEL.test(title)) return {kind:'other'};
  const details = Array.isArray(obj.details) ? obj.details : [];
  const ad = details.some(detail => detail && typeof detail === 'object' && AD_DETAILS.test(clean((detail as Record<string, unknown>).name)));
  if (!video) {
    // Some removed videos have no URL. Only recognize an explicit event label,
    // and only for the YouTube product; do not guess arbitrary Takeout records.
    const header = clean(obj.header).toLowerCase();
    if (/youtube/.test(header) && !clean(obj.titleUrl)) {
      return {kind:ad?'ad':'watch',record:{ timestamp, title: title.replace(WATCH_LABEL, '') || undefined }};
    }
    return {kind:'other'};
  }
  const sub = Array.isArray(obj.subtitles) && obj.subtitles[0] && typeof obj.subtitles[0] === 'object' ? obj.subtitles[0] as Record<string, unknown> : {};
  const channelUrl = youtubeUrl(sub.url, 'channel');
  // Google translates this prefix. Remove known variants, keep the rest unmodified.
  return {kind:ad?'ad':'watch',record:{ timestamp, videoId: video.id, videoUrl: video.url, title: title.replace(WATCH_LABEL, '') || undefined, channel: clean(sub.name) || undefined, channelId: channelUrl?.id, channelUrl: channelUrl?.url }};
}

export function parseJson(text: string): ImportResult {
  const result = empty();
  let obj: unknown;
  try { obj = JSON.parse(text); } catch { throw new Error('INVALID_JSON'); }
  const records = Array.isArray(obj) ? obj : obj && typeof obj === 'object' && Array.isArray((obj as Record<string, unknown>).events) ? (obj as { events: unknown[] }).events : [];
  if (records.length > MAX_RECORDS) throw new Error('TOO_MANY_RECORDS');
  for (const item of records) {
    const record = fromObject(item);
    if (!record && item && typeof item === 'object' && /youtube/i.test(clean((item as Record<string, unknown>).header))) result.skippedEntries.invalidTime++;
    if (record?.kind === 'search') result.searches.push(record.record);
    else if (record?.kind === 'watch') result.watches.push(record.record);
    else if (record?.kind === 'ad') result.ads!.push(record.record);
    else if (record?.kind === 'community') result.communityCount!++;
    else if (record?.kind === 'other') { result.otherCount!++; result.skippedEntries.unsupportedActivity++; }
  }
  if (result.skippedEntries.invalidTime || result.skippedEntries.unsupportedActivity) result.warnings.push('UNRECOGNIZED_EVENTS');
  return result;
}

function decode(text: string): string {
  const named: Record<string, string> = { amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ' };
  return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity: string) => {
    if (entity[0] !== '#') return named[entity.toLowerCase()] ?? whole;
    const n = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2),16) : parseInt(entity.slice(1),10);
    return Number.isFinite(n) && n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '';
  });
}
function plain(html: string): string { return clean(decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g,' ')); }

/** Text-only parsing: no DOMParser, script execution, browser resource loading or DOM insertion. */
export function parseHtml(input: string): ImportResult {
  const result = empty();
  // Remove non-content sections by bounded linear scanning, without constructing DOM.
  const lower = input.toLowerCase();
  let html = '', cursor = 0;
  while (cursor < input.length) {
    const start = lower.indexOf('<', cursor);
    if (start < 0) { html += input.slice(cursor); break; }
    html += input.slice(cursor, start);
    const tail = lower.slice(start, start + 24);
    const tag = /^<(script|style|template|iframe)\b/.exec(tail)?.[1];
    const comment = tail.startsWith('<!--');
    if (!tag && !comment) { html += '<'; cursor = start + 1; continue; }
    const end = lower.indexOf(comment ? '-->' : '</' + tag + '>', start + 1);
    if (end < 0) break;
    cursor = end + (comment ? 3 : tag!.length + 3);
  }
  const blocks = html.split(/(?=<div\b[^<>]{0,4096}class\s*=\s*["'][^"'<>]{0,4096}\bcontent-cell\b)/i);
  if (blocks.length > MAX_RECORDS * 4) throw new Error('TOO_MANY_RECORDS');
  for (const block of blocks) {
    if (!/^<div\b[^<>]{0,4096}class\s*=\s*["'][^"'<>]{0,4096}\bcontent-cell\b/i.test(block)) continue;
    const links: { href: string; text: string }[] = [];
    const linkRegex = /<a\b([^<>]{0,4096})>([^<>]{0,2000})<\/a\s*>/gi;
    for (const match of block.matchAll(linkRegex)) {
      if (links.length >= 100) break;
      const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(match[1]);
      if (href) links.push({href: decode(href[1] ?? href[2] ?? ''), text: plain(match[2])});
    }
    const first = links.find(l => youtubeUrl(l.href,'watch') || youtubeUrl(l.href,'search'));
    const video = first && youtubeUrl(first.href, 'watch');
    const search = first && youtubeUrl(first.href, 'search');
    // Dates follow the event links in Takeout's event content cell.
    const pieces = block.replace(/<br\s*\/?>/gi,'\n').replace(/<\/div\s*>/gi,'\n').split('\n');
    const timestamp = pieces.map(plain).map(date).find(Boolean);
    if (!timestamp) { result.skippedEntries.invalidTime++; continue; }
    const description = plain(pieces[0]);
    // Advertisement source is metadata, not the video title or channel link.
    // A normal video named “Google Ads” must remain a normal watch.
    const isAd = pieces.slice(1).some(piece => !/<a\b/i.test(piece) && AD_DETAILS.test(plain(piece)));
    if (links.some(link => COMMUNITY.test(link.href))) { result.communityCount!++; continue; }
    if (!first) {
      if (WATCH_LABEL.test(description)) (isAd?result.ads!:result.watches).push({ timestamp, title: description.replace(WATCH_LABEL, '') || undefined });
      else result.skippedEntries.unsupportedActivity++;
    } else if (search?.query && SEARCH_LABEL.test(description)) result.searches.push({ timestamp, query: search.query });
    else if (video && WATCH_LABEL.test(description)) {
      const channelLink = links.find(l => youtubeUrl(l.href,'channel'));
      const ch = channelLink && youtubeUrl(channelLink.href,'channel');
      (isAd?result.ads!:result.watches).push({ timestamp, videoId: video.id, videoUrl: video.url, title: first?.text || undefined, channel: channelLink?.text || undefined, channelUrl: ch?.url, channelId: ch?.id });
    } else result.skippedEntries.unsupportedActivity++;
  }
  if (result.skippedEntries.invalidTime || result.skippedEntries.unsupportedActivity) result.warnings.push('UNRECOGNIZED_EVENTS');
  return result;
}
