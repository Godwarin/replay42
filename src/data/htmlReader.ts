import { parseHtml } from './parse';
import type { ImportResult } from './types';

// Frame Takeout content cells across UTF-8 chunks. Discard page headers and
// inert sections before looking for events, including markers inside comments.
export function createHtmlReader() {
  const skippedEntries = { invalidTime: 0, unsupportedActivity: 0 };
  const result: ImportResult = { skippedEntries, watches: [], searches: [], ads: [], communityCount: 0, otherCount: 0, warnings: [] };
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let carry = '';
  let close: RegExp | undefined;
  let closeLength = 0;
  let cell: string[] | undefined;
  let length = 0;
  let cells = 0;
  function append(text: string) {
    if (!cell || !text) return;
    length += text.length;
    if (length > 32 * 1024 * 1024) throw new Error('ENTRY_TOO_LARGE');
    cell.push(text);
  }
  function finishCell() {
    if (!cell) return;
    const parsed = parseHtml(cell.join(''));
    for (const event of parsed.watches) result.watches.push(event);
    for (const event of parsed.searches) result.searches.push(event);
    for (const event of parsed.ads ?? []) result.ads!.push(event);
    result.communityCount! += parsed.communityCount ?? 0;
    skippedEntries.invalidTime += parsed.skippedEntries?.invalidTime ?? 0;
    skippedEntries.unsupportedActivity += parsed.skippedEntries?.unsupportedActivity ?? 0;
    for (const warning of parsed.warnings) if (!result.warnings.includes(warning)) result.warnings.push(warning);
    if (result.watches.length + result.searches.length + result.ads!.length > 300_000) throw new Error('TOO_MANY_RECORDS');
  }
  function scan(chunk: string, final: boolean) {
    const text = carry + chunk;
    carry = '';
    let pos = 0;
    const marker = /<!--|<(script|style|template|iframe)\b|<div\b/gi;
    while (pos < text.length) {
      if (close) {
        close.lastIndex = pos;
        if (!close.exec(text)) { carry = text.slice(Math.max(pos, text.length - closeLength + 1)); return; }
        pos = close.lastIndex;
        close = undefined;
        continue;
      }
      marker.lastIndex = pos;
      const match = marker.exec(text);
      if (!match) {
        const split = final ? text.length : Math.max(pos, text.length - 10);
        append(text.slice(pos, split));
        carry = text.slice(split);
        return;
      }
      append(text.slice(pos, match.index));
      if (!final && marker.lastIndex === text.length) { carry = text.slice(match.index); return; }
      pos = marker.lastIndex;
      if (match[0] === '<!--' || match[1]) {
        const delimiter = match[1] ? '</' + match[1] + '>' : '-->';
        close = new RegExp(delimiter, 'ig');
        closeLength = delimiter.length;
        continue;
      }
      const end = text.indexOf('>', pos);
      if (end < 0 && !final && text.length - match.index <= 8200) { carry = text.slice(match.index); return; }
      if (end >= pos && end - match.index <= 8200) {
        const tag = text.slice(match.index, end + 1);
        if (/^<div\b[^<>]{0,4096}class\s*=\s*["'][^"'<>]{0,4096}\bcontent-cell\b/i.test(tag)) {
          finishCell();
          if (++cells > 1_200_000) throw new Error('TOO_MANY_RECORDS');
          cell = [];
          length = 0;
        }
        append(tag);
        pos = end + 1;
      } else append(match[0]);
    }
  }
  return {
    write(bytes: Uint8Array) { scan(decoder.decode(bytes, { stream: true }), false); },
    finish() { scan(decoder.decode(), true); finishCell(); return result; }
  };
}
