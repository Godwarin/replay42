import { importFiles } from './import';
import { analyzeYear, availableYears } from '../analytics';
import type { ImportResult } from './types';

type Request = { files: File[] } | { demo: ImportResult } | { year: number };
let history: ImportResult | undefined;

self.onmessage = async (event: MessageEvent<Request>) => {
  try {
    const request = event.data;
    if ('year' in request) {
      if (!history) throw new Error('NO_HISTORY');
      self.postMessage({ type: 'year', result: analyzeYear(history.watches, history.searches, request.year) });
      return;
    }

    let lastPercent = -1;
    history = 'demo' in request ? request.demo : await importFiles(request.files, progress => {
      const percent = Math.floor(progress.completed / progress.total * 100);
      if (percent === lastPercent) return;
      lastPercent = percent;
      self.postMessage({ type: 'progress', percent });
    });
    const years = availableYears(history.watches, history.searches);
    if (!years.length) throw new Error('NO_HISTORY');
    const result = analyzeYear(history.watches, history.searches, years[0]);
    self.postMessage({ type: 'ready', years, warnings: history.warnings, skippedEntries: history.skippedEntries, result });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'IMPORT_FAILED';
    self.postMessage({ type: 'error', code: /^[A-Z_]+$/.test(code) ? code : 'IMPORT_FAILED' });
  }
};
