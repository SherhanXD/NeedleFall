// One versioned export (R18.4–R18.6, design §12.8). Custom data only; demo, practice and sample data never leave.
import type { CardRecord, Kit, ObservedCalibration } from '../model/types';

export const EXPORT_FORMAT = 'needlefall-export';
export const EXPORT_SCHEMA_VERSION = 1;

export interface ExportCalibration {
  rodMm: number | null;
  punchMm: number;
  observed: ObservedCalibration;
}

export interface ExportFileV1 {
  format: typeof EXPORT_FORMAT;
  schemaVersion: 1;
  exportedAt: string;
  kits: { kitId: string; kitKey: string; formatVersion: string; title: string; questions: { position: number; label: string; short: string; phrase?: string }[] }[];
  records: { cardId: string; kitId: string; kitKey: string | null; unresolved: boolean; written: string[]; holes: string[]; acks: { position: number; kind: string; at: string }[] }[];
  calibration: ExportCalibration;
}

export function buildExport(kits: readonly Kit[], records: readonly CardRecord[], calibration: ExportCalibration, now: Date = new Date()): ExportFileV1 {
  const customRecords = records.filter((r) => r.origin === 'custom');
  // Include every kit a custom record refers to (including the demo kit definition, never its cards).
  const neededKeys = new Set(customRecords.map((r) => r.kitKey).filter((k): k is string => k != null));
  // An unresolved record (kitKey null) keeps every known kit that shares its printed ID (review finding 2).
  const unresolvedIds = new Set(customRecords.filter((r) => r.kitKey === null).map((r) => r.kitId));
  const kitList = kits.filter((k) => k.origin === 'custom' || neededKeys.has(k.kitKey) || unresolvedIds.has(k.kitId));
  const unique = new Map(kitList.map((k) => [k.kitKey, k]));
  return {
    format: EXPORT_FORMAT,
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    kits: [...unique.values()].map((k) => ({
      kitId: k.kitId, kitKey: k.kitKey, formatVersion: k.formatVersion, title: k.title,
      questions: k.questions.map((q) => ({ position: q.position, label: q.label, short: q.short, ...(q.phrase ? { phrase: q.phrase } : {}) })),
    })),
    records: customRecords.map((r) => ({
      cardId: r.cardId, kitId: r.kitId, kitKey: r.kitKey, unresolved: r.kitKey === null,
      written: [...r.written], holes: [...r.holes], acks: r.acks.map((a) => ({ ...a })),
    })),
    calibration: { rodMm: calibration.rodMm, punchMm: calibration.punchMm, observed: { ...calibration.observed } },
  };
}

export function exportFileName(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `needlefall-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}.json`;
}
