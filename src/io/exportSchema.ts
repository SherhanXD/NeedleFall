// Hand-written shape check for the export (R18.6). Used by tests; there is no import UI in this release (R18.7).
export function exportShapeErrors(x: unknown): string[] {
  const e: string[] = [];
  const o = x as Record<string, unknown>;
  if (!o || typeof o !== 'object') return ['Export is not an object.'];
  if (o.format !== 'needlefall-export') e.push('format must be "needlefall-export".');
  if (o.schemaVersion !== 1) e.push('schemaVersion must be 1.');
  if (typeof o.exportedAt !== 'string' || Number.isNaN(Date.parse(o.exportedAt))) e.push('exportedAt must be an ISO date.');
  if (!Array.isArray(o.kits)) e.push('kits must be an array.');
  if (!Array.isArray(o.records)) e.push('records must be an array.');
  const kitKeys = new Set<string>();
  for (const [i, k] of ((o.kits as Record<string, unknown>[]) ?? []).entries()) {
    if (typeof k.kitId !== 'string' || !/^[0-9A-Z]{3}-[0-9A-Z]{3}$/.test(k.kitId)) e.push(`Kit ${i}: kitId must look like XXX-XXX.`);
    if (typeof k.kitKey !== 'string') e.push(`Kit ${i}: kitKey missing.`);
    else kitKeys.add(k.kitKey);
    if (typeof k.formatVersion !== 'string') e.push(`Kit ${i}: formatVersion missing.`);
    const qs = k.questions as Record<string, unknown>[];
    if (!Array.isArray(qs) || qs.length < 1 || qs.length > 8) e.push(`Kit ${i}: needs 1–8 questions.`);
    else qs.forEach((q, j) => {
      if (q.position !== j + 1) e.push(`Kit ${i} question ${j + 1}: position must be ${j + 1}.`);
      if (typeof q.label !== 'string' || !q.label) e.push(`Kit ${i} question ${j + 1}: label missing.`);
    });
  }
  for (const r of ((o.records as Record<string, unknown>[]) ?? [])) {
    const id = String(r.cardId);
    if (!/^[A-Z0-9-]{1,6}$/.test(id)) e.push(`Record ${id}: card ID must be 1–6 characters A–Z, 0–9 or -.`);
    if (r.kitKey !== null && !kitKeys.has(String(r.kitKey))) e.push(`Record ${id}: refers to a kit that is not in the file.`);
    if (r.unresolved !== (r.kitKey === null)) e.push(`Record ${id}: unresolved flag disagrees with kitKey.`);
    for (const [k, allowed] of [['written', ['yes', 'no', 'unknown']], ['holes', ['open', 'intact', 'unclear']]] as const) {
      const arr = r[k];
      if (!Array.isArray(arr)) { e.push(`Record ${id}: ${k} must be an array.`); continue; }
      arr.forEach((v, j) => { if (!(allowed as readonly string[]).includes(v as string)) e.push(`Record ${id}: ${k === 'holes' ? 'hole' : 'answer'} ${j + 1} has unknown value '${String(v)}'.`); });
    }
    if (Array.isArray(r.written) && Array.isArray(r.holes) && r.written.length !== r.holes.length) e.push(`Record ${id}: written and holes lengths differ.`);
    if (!Array.isArray(r.acks)) e.push(`Record ${id}: acks must be an array.`);
  }
  const cal = o.calibration as Record<string, unknown> | undefined;
  if (!cal || typeof cal !== 'object') e.push('calibration missing.');
  return e;
}
