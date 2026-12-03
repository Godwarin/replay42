export interface WatchRecord {
  timestamp: string;
  videoId?: string;
  videoUrl?: string;
  title?: string;
  channelId?: string;
  channelUrl?: string;
  channel?: string;
}
export interface SearchRecord { timestamp: string; query: string }
export interface SkippedEntries { invalidTime: number; unsupportedActivity: number }
export interface ImportResult {
  watches: WatchRecord[];
  searches: SearchRecord[];
  warnings: string[];
  skippedEntries?: SkippedEntries;
  ads?: WatchRecord[];
  communityCount?: number;
  otherCount?: number;
}
export interface ImportProgress { stage: string; completed: number; total: number }
