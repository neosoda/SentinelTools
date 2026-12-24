'use client';

import React, { useEffect, useMemo, useState } from 'react';
import yaml from 'js-yaml';
import { Copy, Check, Download, RefreshCw } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

const SAMPLE_CSV = `id,name,city,department,salary,active
1,Ada Lovelace,London,Engineering,124000,true
2,Grace Hopper,New York,Engineering,132000,true
3,Alan Turing,Manchester,Research,118000,true
4,Katherine Johnson,Hampton,Research,128000,true
5,Ada Lovelace,London,Engineering,124000,true
6,Linus Torvalds,Helsinki,,135000,false`;

const SAMPLE_JSON = JSON.stringify(
  {
    project: 'SentinelTools',
    version: 2,
    localOnly: true,
    tags: ['privacy', 'browser', 'fast'],
    metrics: { tools: 703, uploads: 0 },
    items: [
      { id: 1, name: 'Ada', score: 98 },
      { id: 2, name: 'Grace', score: 95 },
    ],
  },
  null,
  2
);

function parseDelimited(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || (ch === '\r' && text[i + 1] === '\n')) {
      if (ch === '\r') i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

function toDelimited(rows: string[][], delimiter = ','): string {
  return rows
    .map((r) =>
      r
        .map((c) => {
          const s = String(c ?? '');
          return s.includes(delimiter) || s.includes('"') || s.includes('\n')
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        })
        .join(delimiter)
    )
    .join('\n');
}

function flattenObj(obj: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) flattenObj(v, key, out);
      else out[key] = v;
    }
  } else {
    out[prefix || 'value'] = obj;
  }
  return out;
}

function unflattenObj(obj: Record<string, unknown>): Record<string, unknown> {
  const res: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    const parts = key.split('.');
    let cur: Record<string, unknown> = res;
    parts.forEach((p, idx) => {
      if (idx === parts.length - 1) cur[p] = val;
      else {
        if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
        cur = cur[p] as Record<string, unknown>;
      }
    });
  }
  return res;
}

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === 'object') {
    return Object.fromEntries(
      Object.keys(val as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortKeysDeep((val as Record<string, unknown>)[k])])
    );
  }
  return val;
}

function inferTs(val: unknown, name = 'Root'): string {
  const defs: string[] = [];
  function typeOf(v: unknown, keyName: string): string {
    if (v === null) return 'null';
    if (Array.isArray(v)) {
      if (v.length === 0) return 'unknown[]';
      return `${typeOf(v[0], keyName + 'Item')}[]`;
    }
    if (typeof v === 'object') {
      const iface = keyName.replace(/[^a-zA-Z0-9]/g, '').replace(/^./, (c) => c.toUpperCase()) || 'Item';
      const fields = Object.entries(v as Record<string, unknown>)
        .map(([k, val]) => `  ${k}: ${typeOf(val, k)};`)
        .join('\n');
      defs.push(`export interface ${iface} {\n${fields}\n}`);
      return iface;
    }
    return typeof v;
  }
  typeOf(val, name);
  return defs.reverse().join('\n\n');
}

function inferJsonSchema(val: unknown): Record<string, unknown> {
  if (val === null) return { type: 'null' };
  if (Array.isArray(val)) return { type: 'array', items: val.length ? inferJsonSchema(val[0]) : {} };
  if (typeof val === 'object') {
    const props: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      props[k] = inferJsonSchema(v);
      required.push(k);
    }
    return { type: 'object', properties: props, required };
  }
  return { type: typeof val };
}

function generateMockRows(count: number, schema: string): Record<string, unknown>[] {
  const firsts = ['Ada', 'Grace', 'Alan', 'Linus', 'Katherine', 'Margaret', 'Ken', 'Dennis', 'Barbara', 'Tim'];
  const lasts = ['Lovelace', 'Hopper', 'Turing', 'Torvalds', 'Johnson', 'Hamilton', 'Thompson', 'Ritchie', 'Liskov', 'Berners'];
  const cities = ['London', 'Paris', 'Tokyo', 'Berlin', 'Oslo', 'Toronto', 'Austin', 'Seoul', 'Zurich', 'Amsterdam'];
  const roles = ['Engineer', 'Designer', 'Analyst', 'Product', 'Security', 'Research'];
  return Array.from({ length: count }, (_, i) => {
    const f = firsts[i % firsts.length];
    const l = lasts[(i * 3) % lasts.length];
    if (schema === 'orders') {
      return {
        order_id: `ORD-${1001 + i}`,
        customer: `${f} ${l}`,
        amount: Number((24.5 + ((i * 37) % 450)).toFixed(2)),
        currency: 'USD',
        status: ['paid', 'shipped', 'delivered', 'pending'][i % 4],
        created_at: new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
      };
    }
    return {
      id: i + 1,
      name: `${f} ${l}`,
      email: `${f.toLowerCase()}.${l.toLowerCase()}${i + 1}@example.com`,
      city: cities[(i * 2) % cities.length],
      role: roles[i % roles.length],
      score: 60 + ((i * 13) % 41),
    };
  });
}

export function DataEngine({ tool, initialFile, initialText }: ToolEngineProps) {
  const slug = tool.slug;
  const isMock = slug.startsWith('mock-');
  const isCsv =
    slug.startsWith('csv-') ||
    slug === 'tsv-to-csv';
  const isYaml = slug === 'yaml-json' || slug === 'yaml-formatter';
  const isDiff = slug === 'json-diff';

  const [input, setInput] = useState(
    initialText ||
      (isCsv
        ? slug === 'tsv-to-csv'
          ? SAMPLE_CSV.replace(/,/g, '\t')
          : SAMPLE_CSV
        : SAMPLE_JSON)
  );
  const [input2, setInput2] = useState(
    JSON.stringify({ project: 'SentinelTools', version: 3, localOnly: true, tags: ['privacy', 'offline'] }, null, 2)
  );
  const [delimiter, setDelimiter] = useState(slug === 'tsv-to-csv' ? '\t' : ',');
  const [outDelimiter, setOutDelimiter] = useState(slug === 'csv-to-tsv' ? '\t' : ';');
  const [tableName, setTableName] = useState('records');
  const [jsonPathQuery, setJsonPathQuery] = useState('items.0.name');
  const [indent, setIndent] = useState(2);
  const [filterText, setFilterText] = useState('');
  const [sortCol, setSortCol] = useState(0);
  const [dedupeOn, setDedupeOn] = useState(slug === 'csv-duplicates');
  const [mockCount, setMockCount] = useState(12);
  const [mockSchema, setMockSchema] = useState('users');
  const [mockFmt, setMockFmt] = useState<'json' | 'csv' | 'sql'>(slug === 'mock-csv' ? 'csv' : 'json');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialFile) {
      initialFile.text().then((t) => setInput(t));
    }
  }, [initialFile]);

  const copyOut = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const downloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  // Mock data mode
  const mockOutput = useMemo(() => {
    if (!isMock) return '';
    const rows = generateMockRows(Math.max(1, Math.min(500, mockCount)), mockSchema);
    if (mockFmt === 'json') return JSON.stringify(rows, null, 2);
    const headers = Object.keys(rows[0] || {});
    if (mockFmt === 'csv') {
      return toDelimited([headers, ...rows.map((r) => headers.map((h) => String(r[h] ?? '')))]);
    }
    return rows
      .map(
        (r) =>
          `INSERT INTO ${mockSchema} (${headers.join(', ')}) VALUES (${headers
            .map((h) => (typeof r[h] === 'number' ? r[h] : `'${String(r[h]).replace(/'/g, "''")}'`))
            .join(', ')});`
      )
      .join('\n');
  }, [isMock, mockCount, mockSchema, mockFmt]);

  // CSV processing
  const csvData = useMemo(() => {
    if (!isCsv) return null;
    const rawRows = parseDelimited(input, delimiter);
    if (rawRows.length === 0) return { headers: [], rows: [], dupes: 0, missingPerCol: [] as number[], numericColIdx: -1 };
    const headers = rawRows[0];
    let body = rawRows.slice(1);
    const seen = new Set<string>();
    let dupes = 0;
    const deduped: string[][] = [];
    for (const r of body) {
      const sig = JSON.stringify(r);
      if (seen.has(sig)) dupes++;
      else {
        seen.add(sig);
        deduped.push(r);
      }
    }
    if (dedupeOn) body = deduped;
    if (filterText.trim()) {
      const q = filterText.toLowerCase();
      body = body.filter((r) => r.some((c) => c.toLowerCase().includes(q)));
    }
    if (slug === 'csv-sort-filter' && sortCol >= 0) {
      body = [...body].sort((a, b) => (a[sortCol] || '').localeCompare(b[sortCol] || '', undefined, { numeric: true }));
    }
    const missingPerCol = headers.map((_, ci) => body.filter((r) => !(r[ci] || '').trim()).length);
    const numericColIdx = headers.findIndex((_, ci) => body.length > 0 && body.every((r) => r[ci] === '' || !isNaN(Number(r[ci]))));
    return { headers, rows: body, dupes, missingPerCol, numericColIdx };
  }, [isCsv, input, delimiter, dedupeOn, filterText, slug, sortCol]);

  // JSON / YAML transformation
  const jsonResult = useMemo(() => {
    if (isCsv || isMock) return { output: '', error: '', valid: true };
    try {
      if (slug === 'json-unescape') {
        return { output: JSON.parse(`"${input.replace(/^"|"$/g, '')}"`), error: '', valid: true };
      }
      if (slug === 'json-escape') {
        return { output: JSON.stringify(input), error: '', valid: true };
      }
      if (isYaml) {
        try {
          const parsedJson = JSON.parse(input);
          return { output: yaml.dump(parsedJson, { indent }), error: '', valid: true };
        } catch {
          const parsedYaml = yaml.load(input);
          return {
            output: slug === 'yaml-formatter' ? yaml.dump(parsedYaml, { indent }) : JSON.stringify(parsedYaml, null, indent),
            error: '',
            valid: true,
          };
        }
      }
      const parsed = JSON.parse(input);
      if (slug === 'json-minifier') return { output: JSON.stringify(parsed), error: '', valid: true };
      if (slug === 'json-sort-keys') return { output: JSON.stringify(sortKeysDeep(parsed), null, indent), error: '', valid: true };
      if (slug === 'json-flatten') return { output: JSON.stringify(flattenObj(parsed), null, indent), error: '', valid: true };
      if (slug === 'json-unflatten') return { output: JSON.stringify(unflattenObj(parsed), null, indent), error: '', valid: true };
      if (slug === 'json-to-typescript') return { output: inferTs(parsed), error: '', valid: true };
      if (slug === 'json-schema') return { output: JSON.stringify({ $schema: 'https://json-schema.org/draft/2020-12/schema', ...inferJsonSchema(parsed) }, null, indent), error: '', valid: true };
      if (slug === 'json-path') {
        const parts = jsonPathQuery.replace(/^\$\.?/, '').split('.').filter(Boolean);
        let cur: unknown = parsed;
        for (const p of parts) {
          if (cur && typeof cur === 'object') cur = (cur as Record<string, unknown>)[p];
          else { cur = undefined; break; }
        }
        return { output: JSON.stringify(cur, null, 2) ?? 'undefined', error: '', valid: true };
      }
      if (slug === 'json-to-csv') {
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const cols = [...new Set(arr.flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : ['value'])))];
        const rows = arr.map((o) => cols.map((c) => (o && typeof o === 'object' ? JSON.stringify((o as Record<string, unknown>)[c] ?? '').replace(/^"|"$/g, '') : String(o))));
        return { output: toDelimited([cols, ...rows]), error: '', valid: true };
      }
      if (slug === 'json-to-sql') {
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const cols = [...new Set(arr.flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : [])))];
        const stmts = arr.map((o) => {
          const vals = cols.map((c) => {
            const v = (o as Record<string, unknown>)[c];
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number' || typeof v === 'boolean') return String(v);
            return `'${String(v).replace(/'/g, "''")}'`;
          });
          return `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});`;
        });
        return { output: stmts.join('\n'), error: '', valid: true };
      }
      if (isDiff) {
        const b = JSON.parse(input2);
        const flatA = flattenObj(parsed);
        const flatB = flattenObj(b);
        const keys = [...new Set([...Object.keys(flatA), ...Object.keys(flatB)])].sort();
        const diffs = keys
          .filter((k) => JSON.stringify(flatA[k]) !== JSON.stringify(flatB[k]))
          .map((k) => {
            const lines = [`${k}:`];
            if (k in flatA) lines.push(`  - ${JSON.stringify(flatA[k])}`);
            if (k in flatB) lines.push(`  + ${JSON.stringify(flatB[k])}`);
            return lines.join('\n');
          });
        return { output: diffs.length ? diffs.join('\n\n') : 'No differences — both JSON objects match.', error: '', valid: true };
      }
      return { output: JSON.stringify(parsed, null, indent), error: '', valid: true };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Invalid input', valid: false };
    }
  }, [isCsv, isMock, isYaml, isDiff, input, input2, slug, indent, jsonPathQuery, tableName]);

  // CSV derived export string
  const csvExport = useMemo(() => {
    if (!csvData || !csvData.headers.length) return '';
    if (slug === 'csv-to-json') {
      const objs = csvData.rows.map((r) =>
        Object.fromEntries(csvData.headers.map((h, i) => [h, r[i] ?? '']))
      );
      return JSON.stringify(objs, null, 2);
    }
    if (slug === 'csv-to-sql') {
      return csvData.rows
        .map(
          (r) =>
            `INSERT INTO ${tableName} (${csvData.headers.join(', ')}) VALUES (${csvData.headers
              .map((_, i) => `'${(r[i] ?? '').replace(/'/g, "''")}'`)
              .join(', ')});`
        )
        .join('\n');
    }
    if (slug === 'csv-to-tsv') return toDelimited([csvData.headers, ...csvData.rows], '\t');
    if (slug === 'csv-delimiter-converter') return toDelimited([csvData.headers, ...csvData.rows], outDelimiter);
    return toDelimited([csvData.headers, ...csvData.rows], ',');
  }, [csvData, slug, tableName, outDelimiter]);

  if (isMock) {
    return (
      <div className="space-y-4">
        <div className="card p-5 flex flex-wrap items-end gap-4">
          <label className="text-[12.5px] font-bold">
            Dataset
            <select value={mockSchema} onChange={(e) => setMockSchema(e.target.value)} className="jk-select mt-1 block px-3 py-1.5">
              <option value="users">Users</option>
              <option value="orders">Orders</option>
            </select>
          </label>
          <label className="text-[12.5px] font-bold">
            Rows
            <input type="number" min={1} max={500} value={mockCount} onChange={(e) => setMockCount(Number(e.target.value) || 10)} className="jk-input mt-1 block w-24 px-3 py-1.5" />
          </label>
          <label className="text-[12.5px] font-bold">
            Format
            <select value={mockFmt} onChange={(e) => setMockFmt(e.target.value as typeof mockFmt)} className="jk-select mt-1 block px-3 py-1.5">
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="sql">SQL INSERT</option>
            </select>
          </label>
          <button type="button" onClick={() => copyOut(mockOutput)} className="jk-btn">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy
          </button>
          <button type="button" onClick={() => downloadText(mockOutput, `mock-${mockSchema}.${mockFmt}`)} className="jk-btn jk-btn-primary">
            <Download className="size-4" /> Download
          </button>
        </div>
        <textarea readOnly rows={16} value={mockOutput} className="jk-textarea w-full p-4 font-mono text-[12.5px]" />
      </div>
    );
  }

  if (isCsv && csvData) {
    const chartCol = csvData.numericColIdx >= 0 ? csvData.numericColIdx : 0;
    const chartVals = csvData.rows.slice(0, 12).map((r) => Number(r[chartCol]) || 0);
    const maxVal = Math.max(1, ...chartVals);

    return (
      <div className="space-y-5">
        <div className="card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold">
              <span>{csvData.rows.length} rows &middot; {csvData.headers.length} columns</span>
              {csvData.dupes > 0 && (
                <span className="rounded bg-[var(--warning-soft)] px-2 py-0.5 text-[var(--warning)]">
                  {csvData.dupes} duplicate row(s)
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-[12px] font-bold">
                <input type="checkbox" checked={dedupeOn} onChange={(e) => setDedupeOn(e.target.checked)} />
                Remove duplicates
              </label>
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter rows..."
                className="jk-input px-2.5 py-1 text-[12px]"
              />
              {slug === 'csv-delimiter-converter' && (
                <select value={outDelimiter} onChange={(e) => setOutDelimiter(e.target.value)} className="jk-select px-2 py-1 text-[12px]">
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value={'\t'}>Tab (TSV)</option>
                  <option value="|">Pipe (|)</option>
                </select>
              )}
              {slug === 'csv-to-sql' && (
                <input type="text" value={tableName} onChange={(e) => setTableName(e.target.value)} className="jk-input w-28 px-2 py-1 text-[12px]" placeholder="table" />
              )}
            </div>
          </div>

          <textarea
            rows={7}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="jk-textarea w-full p-3 font-mono text-[12.5px]"
          />
        </div>

        {/* Interactive Table Preview */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[var(--edge)] bg-[var(--paper-2)]">
                <tr>
                  {csvData.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-extrabold">
                      <button type="button" onClick={() => setSortCol(i)} className="hover:underline">
                        {h}
                      </button>
                      {csvData.missingPerCol[i] > 0 && (
                        <span className="ms-1.5 rounded bg-[var(--danger-soft)] px-1 text-[10px] text-[var(--danger)]">
                          {csvData.missingPerCol[i]} empty
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-soft)]">
                {csvData.rows.slice(0, 50).map((row, ri) => (
                  <tr key={ri} className="hover:bg-[var(--hover)]">
                    {csvData.headers.map((_, ci) => (
                      <td key={ci} className="px-3 py-1.5 font-mono text-[12px]">
                        {row[ci] || <span className="text-[var(--ink-4)] italic">empty</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SVG Bar Chart Preview */}
        {(slug === 'csv-chart' || slug === 'csv-studio' || slug === 'csv-analyzer') && chartVals.length > 0 && (
          <div className="card p-5 space-y-3">
            <div className="text-[13.5px] font-extrabold">
              Chart Preview ({csvData.headers[chartCol] || 'Column'})
            </div>
            <div className="flex h-44 items-end gap-2 border-b border-[var(--edge)] pt-4">
              {chartVals.map((v, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <span className="font-mono text-[10px] font-bold">{v}</span>
                  <div
                    className="w-full max-w-[44px] rounded-t-[4px] border border-[var(--edge)] bg-[var(--acid)]"
                    style={{ height: `${Math.max(6, (v / maxVal) * 120)}px` }}
                  />
                  <span className="truncate text-[10px] text-[var(--ink-3)] max-w-[54px]">
                    {csvData.rows[i]?.[1] || `#${i + 1}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Export Output */}
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-extrabold">Output</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => copyOut(csvExport)} className="jk-btn text-[12px]">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
              </button>
              <button
                type="button"
                onClick={() => downloadText(csvExport, `${slug}.${slug.includes('json') ? 'json' : slug.includes('sql') ? 'sql' : 'csv'}`)}
                className="jk-btn jk-btn-primary text-[12px]"
              >
                <Download className="size-3.5" /> Download
              </button>
            </div>
          </div>
          <textarea readOnly rows={8} value={csvExport} className="jk-textarea w-full p-3 font-mono text-[12px]" />
        </div>
      </div>
    );
  }

  // JSON / YAML / Diff UI
  return (
    <div className="space-y-4">
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
            jsonResult.valid
              ? 'bg-[var(--success-soft)] text-[var(--success)]'
              : 'bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {jsonResult.valid ? 'Valid syntax' : `Error: ${jsonResult.error}`}
        </span>

        {slug === 'json-path' && (
          <input
            type="text"
            value={jsonPathQuery}
            onChange={(e) => setJsonPathQuery(e.target.value)}
            placeholder="e.g. metrics.tools or items.0.name"
            className="jk-input px-3 py-1 font-mono text-[12.5px]"
          />
        )}

        {slug === 'json-to-sql' && (
          <input
            type="text"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="Table name"
            className="jk-input w-32 px-2.5 py-1 text-[12.5px]"
          />
        )}

        <label className="ms-auto flex items-center gap-1.5 text-[12px] font-bold">
          Indent
          <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="jk-select px-2 py-1 text-[12px]">
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </label>

        <button type="button" onClick={() => setInput(SAMPLE_JSON)} className="jk-btn text-[12px]">
          <RefreshCw className="size-3.5" /> Sample
        </button>
        <button type="button" onClick={() => copyOut(jsonResult.output)} className="jk-btn text-[12px]">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy Output
        </button>
        <button
          type="button"
          onClick={() => downloadText(jsonResult.output, `${slug}.txt`)}
          className="jk-btn jk-btn-primary text-[12px]"
        >
          <Download className="size-3.5" /> Download
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold text-[var(--ink-2)]">
            {isDiff ? 'JSON A' : 'Input'}
          </div>
          <textarea
            rows={15}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="jk-textarea w-full p-3 font-mono text-[12.5px]"
          />
        </div>

        <div className="card p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold text-[var(--ink-2)]">
            {isDiff ? 'JSON B' : 'Output'}
          </div>
          {isDiff ? (
            <textarea
              rows={15}
              value={input2}
              onChange={(e) => setInput2(e.target.value)}
              className="jk-textarea w-full p-3 font-mono text-[12.5px]"
            />
          ) : (
            <textarea
              readOnly
              rows={15}
              value={jsonResult.output}
              className="jk-textarea w-full p-3 font-mono text-[12.5px]"
            />
          )}
        </div>
      </div>

      {isDiff && (
        <div className="card p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold">Differences</div>
          <pre className="whitespace-pre-wrap rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3 font-mono text-[12px]">
            {jsonResult.output}
          </pre>
        </div>
      )}
    </div>
  );
}
