import { Unzip, UnzipInflate } from 'fflate';
import { createHtmlReader } from './htmlReader';
import { parseJson } from './parse';
import type { ImportProgress, ImportResult, WatchRecord, SearchRecord } from './types';

// Limits apply to actual emitted bytes, not just untrusted ZIP metadata.
const LIMITS = { files: 32, input: 512 * 1024 * 1024, entry: 128 * 1024 * 1024, expanded: 192 * 1024 * 1024, entries: 5000, records: 300_000 };
// Bound inflation from each compressed push as well as cumulative output.
const CHUNK = 16 * 1024;
const validPath = (name: string) => !name.includes('\0') && !/^(?:[a-z]:|[/\\])/i.test(name) && !name.split(/[/\\]/).includes('..');
const supported = (name: string) => /\.(?:json|html?)$/i.test(name);
const zipName = (name: string) => /\.zip$/i.test(name);

export async function importFiles(files: File[], onProgress: (progress: ImportProgress) => void = () => {}): Promise<ImportResult> {
  if (!files.length) throw new Error('NO_FILES');
  if (files.length > LIMITS.files) throw new Error('TOO_MANY_FILES');
  if (files.reduce((sum, f) => sum + f.size, 0) > LIMITS.input) throw new Error('INPUT_TOO_LARGE');
  const skippedEntries = { invalidTime: 0, unsupportedActivity: 0 };
  const result: ImportResult = { skippedEntries, watches: [], searches: [], ads: [], communityCount:0, otherCount:0, warnings: [] };
  // Multiplicity is preserved within each source. Across sources, retain the
  // largest observed multiplicity for an identifiable event.
  const seen = {
    watches: new Map<string, number>(),
    searches: new Map<string, number>(),
    ads: new Map<string, number>(),
  };
  function merge<T>(target: T[], records: T[], counts: Map<string, number>, keyOf: (record: T) => string | undefined) {
    const sourceCounts = new Map<string, number>();
    for (const record of records) {
      const key = keyOf(record);
      if (!key) { target.push(record); continue; }
      const occurrence = (sourceCounts.get(key) ?? 0) + 1;
      sourceCounts.set(key, occurrence);
      if (occurrence > (counts.get(key) ?? 0)) target.push(record);
    }
    for (const [key, count] of sourceCounts) counts.set(key, Math.max(count, counts.get(key) ?? 0));
  }
  const watchKey = (record: WatchRecord) => record.videoId ? JSON.stringify([record.timestamp,record.videoId]) : undefined;
  const searchKey = (record: SearchRecord) => JSON.stringify([record.timestamp,record.query]);
  let expanded = 0;
  let candidates = 0;
  let failed = 0;
  let completed = 0;
  const accept = (parsed: ImportResult) => {
      if (result.watches.length + result.searches.length + (result.ads?.length ?? 0)
          + parsed.watches.length + parsed.searches.length + (parsed.ads?.length ?? 0) > LIMITS.records) throw new Error('TOO_MANY_RECORDS');
      merge(result.watches, parsed.watches, seen.watches, watchKey);
      merge(result.searches, parsed.searches, seen.searches, searchKey);
      merge(result.ads!, parsed.ads ?? [], seen.ads, watchKey);
      result.communityCount! += parsed.communityCount ?? 0;
      result.otherCount! += parsed.otherCount ?? 0;
      skippedEntries.invalidTime += parsed.skippedEntries?.invalidTime ?? 0;
      skippedEntries.unsupportedActivity += parsed.skippedEntries?.unsupportedActivity ?? 0;
      for (const warning of parsed.warnings) if (!result.warnings.includes(warning)) result.warnings.push(warning);
  };
  function source(name: string) {
    candidates++;
    const html = /\.html?$/i.test(name) ? createHtmlReader() : undefined;
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const parts: string[] = [];
    let invalid = false;
    return (chunk: Uint8Array, final: boolean) => {
      if (invalid) return;
      try {
        if (html) {
          html.write(chunk);
          if (final) accept(html.finish());
        } else {
          parts.push(decoder.decode(chunk, { stream: !final }));
          if (final) {
            const text = parts.join('');
            parts.length = 0;
            accept(parseJson(text));
          }
        }
      } catch (error) {
        if (error instanceof Error && ['TOO_MANY_RECORDS', 'ENTRY_TOO_LARGE'].includes(error.message)) throw error;
        failed++;
        invalid = true;
      }
    };
  }
  const addBytes = (size: number) => {
    expanded += size;
    if (expanded > LIMITS.expanded) throw new Error('EXPANDED_TOO_LARGE');
  };

  for (const file of files) {
    onProgress({ stage: 'reading', completed, total: files.length });
    if (zipName(file.name)) {
      if (file.size < 22) throw new Error('INVALID_ZIP');
      // ZIP end-of-central-directory record must be present in the last 65,557 bytes.
      const tail = new Uint8Array(await file.slice(Math.max(0, file.size - 65557)).arrayBuffer());
      let eocd = false;
      for (let i = tail.length - 22; i >= 0; i--) {
        if (tail[i] === 0x50 && tail[i+1] === 0x4b && tail[i+2] === 5 && tail[i+3] === 6 && i + 22 + (tail[i+20] | tail[i+21] << 8) === tail.length) { eocd = true; break; }
      }
      if (!eocd) throw new Error('INVALID_ZIP');
      let entries = 0;
      let zipError: Error | undefined;
      const unzip = new Unzip(entry => {
        if (++entries > LIMITS.entries) throw new Error('TOO_MANY_ENTRIES');
        if (!validPath(entry.name)) throw new Error('UNSAFE_ARCHIVE_PATH');
        if (!supported(entry.name)) return;
        let size = 0;
        const consume = source(entry.name);
        entry.ondata = (err, chunk, final) => {
          // fflate catches exceptions from this callback and invokes it again
          // with an error. Preserve our original limit error outside the callback.
          if (zipError) return;
          try {
            if (err) throw new Error('INVALID_ZIP');
            size += chunk.length;
            addBytes(chunk.length);
            if (size > LIMITS.entry) throw new Error('ENTRY_TOO_LARGE');
            consume(chunk, final);
          } catch (error) {
            zipError = error instanceof Error ? error : new Error('INVALID_ZIP');
          }
        };
        entry.start();
      });
      unzip.register(UnzipInflate);
      try {
        for (let offset = 0; offset < file.size; offset += CHUNK) {
          const bytes = new Uint8Array(await file.slice(offset, offset + CHUNK).arrayBuffer());
          unzip.push(bytes, offset + CHUNK >= file.size);
          if (zipError) throw zipError;
          onProgress({ stage: 'extracting', completed: completed + Math.min((offset + bytes.length) / file.size, 1), total: files.length });
        }
      } catch (e) {
        if (e instanceof Error && /^(TOO_MANY|EXPANDED_|ENTRY_|UNSAFE_)/.test(e.message)) throw e;
        throw new Error('INVALID_ZIP');
      }
    } else if (supported(file.name)) {
      if (file.size > LIMITS.entry) throw new Error('ENTRY_TOO_LARGE');
      addBytes(file.size);
      const consume = source(file.name);
      const step = 256 * 1024;
      for (let offset = 0; offset < file.size; offset += step) {
        const bytes = new Uint8Array(await file.slice(offset, offset + step).arrayBuffer());
        consume(bytes, offset + bytes.length === file.size);
        onProgress({ stage: 'reading', completed: completed + (offset + bytes.length) / file.size, total: files.length });
      }
      if (!file.size) consume(new Uint8Array(), true);
    } else {
      result.warnings.push('UNSUPPORTED_FILE');
    }
    completed++;
    onProgress({ stage: 'reading', completed, total: files.length });
  }
  if (failed) result.warnings.push('SOME_FILES_INVALID');
  // An ad copy and a watch copy with the same timestamp and ID may be one
  // event with missing metadata, or separate events. Avoid silently deleting
  // either and surface the ambiguity to the user.
  if ([...seen.ads.keys()].some(key => seen.watches.has(key))) {
    result.warnings.push('AMBIGUOUS_AD_OVERLAP');
  }
  if (!candidates) throw new Error('NO_SUPPORTED_FILES');
  if (!result.watches.length && !result.searches.length) throw new Error(failed === candidates ? 'INVALID_HISTORY' : 'NO_HISTORY');
  return result;
}
