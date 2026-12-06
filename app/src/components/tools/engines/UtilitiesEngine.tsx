'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Download, Play, Pause, RotateCcw, Dices, RefreshCw } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

const UNIT_GROUPS: Record<string, { label: string; units: Record<string, number> }> = {
  length: { label: 'Length', units: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 } },
  weight: { label: 'Weight', units: { Kilogram: 1, Gram: 0.001, Milligram: 1e-6, Pound: 0.45359237, Ounce: 0.0283495, MetricTon: 1000 } },
  speed: { label: 'Speed', units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, Knot: 0.514444 } },
  area: { label: 'Area', units: { 'm²': 1, 'km²': 1e6, Hectare: 10000, Acre: 4046.856, 'ft²': 0.092903, 'in²': 0.00064516 } },
  volume: { label: 'Volume', units: { Liter: 1, Milliliter: 0.001, 'm³': 1000, 'US Gallon': 3.78541, 'US Cup': 0.236588, 'fl oz': 0.0295735 } },
  bytes: { label: 'Data / Bytes', units: { Byte: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, Bit: 0.125 } },
};

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) { [a, b] = [b, a % b]; }
  return a || 1;
}

function toRoman(num: number): string {
  const n = Math.max(1, Math.min(3999, Math.floor(num)));
  const vals: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [v, s] of vals) {
    while (rem >= v) { out += s; rem -= v; }
  }
  return out;
}

function numberToWords(num: number): string {
  const n = Math.floor(Math.abs(num));
  if (n === 0) return 'zero';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const chunk = (x: number): string => {
    if (x < 20) return ones[x];
    if (x < 100) return tens[Math.floor(x / 10)] + (x % 10 ? '-' + ones[x % 10] : '');
    return ones[Math.floor(x / 100)] + ' hundred' + (x % 100 ? ' ' + chunk(x % 100) : '');
  };
  const scales = ['', 'thousand', 'million', 'billion'];
  let rem = n, idx = 0;
  const parts: string[] = [];
  while (rem > 0) {
    const c = rem % 1000;
    if (c) parts.unshift(chunk(c) + (scales[idx] ? ' ' + scales[idx] : ''));
    rem = Math.floor(rem / 1000);
    idx++;
  }
  return (num < 0 ? 'minus ' : '') + parts.join(' ');
}

function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function factorial(n: number): string {
  const k = Math.max(0, Math.min(170, Math.floor(n)));
  let res = 1;
  for (let i = 2; i <= k; i++) res *= i;
  return res.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function evalSciExpr(expr: string): string {
  try {
    const safe = expr
      .replace(/π/g, 'Math.PI')
      .replace(/\be\b/g, 'Math.E')
      .replace(/\^/g, '**')
      .replace(/\b(sin|cos|tan|sqrt|abs|log10|log|exp|round|floor|ceil)\b/g, 'Math.$1');
    if (/[^0-9+\-*/().,%\sMathPIEsincoqrtablgexrundfl*]/.test(safe.replace(/Math\.\w+/g, ''))) {
      return 'Invalid expression';
    }
    const val = Function(`"use strict"; return (${safe});`)();
    return typeof val === 'number' && isFinite(val) ? String(Number(val.toPrecision(12))) : 'NaN';
  } catch {
    return 'Error';
  }
}

export function UtilitiesEngine({ tool }: ToolEngineProps) {
  const slug = tool.slug;
  const [copied, setCopied] = useState(false);
  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  // Scientific calculator state
  const [expr, setExpr] = useState('sin(3.14159/6) + sqrt(144) * 2');
  const [history, setHistory] = useState<string[]>([]);

  // Unit converter state
  const defaultGroup =
    slug === 'weight-converter' ? 'weight'
    : slug === 'speed-converter' ? 'speed'
    : slug === 'area-converter' ? 'area'
    : slug === 'volume-converter' ? 'volume'
    : slug === 'bytes-converter' ? 'bytes'
    : 'length';
  const [unitGroup, setUnitGroup] = useState(defaultGroup);
  const [unitVal, setUnitVal] = useState(100);
  const [fromUnit, setFromUnit] = useState(Object.keys(UNIT_GROUPS[defaultGroup].units)[0]);
  const [toUnit, setToUnit] = useState(Object.keys(UNIT_GROUPS[defaultGroup].units)[1]);
  const [tempC, setTempC] = useState(25);

  // QR & Barcode state
  const [qrInput, setQrInput] = useState(
    slug === 'wifi-qr'
      ? 'WIFI:T:WPA;S:MyNetwork;P:SecretPass123;;'
      : slug === 'vcard-qr'
      ? 'BEGIN:VCARD\nVERSION:3.0\nN:Lovelace;Ada\nFN:Ada Lovelace\nEMAIL:ada@example.com\nEND:VCARD'
      : slug.includes('barcode')
      ? '5901234123457'
      : 'https://sentinelstudio.local'
  );
  const [qrPng, setQrPng] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  // Timestamp / Date / Timer state
  // Fixed SSR-safe default; set to real "now" in an effect after mount (avoids hydration mismatch)
  const [epochSec, setEpochSec] = useState(1700000000);
  const [dateA, setDateA] = useState('2026-01-01');
  const [dateB, setDateB] = useState('2026-12-31');
  const [addDaysVal, setAddDaysVal] = useState(30);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(slug === 'pomodoro-timer' ? 25 * 60000 : slug === 'timer' || slug === 'countdown-timer' ? 5 * 60000 : 0);
  const timerRef = useRef<number | null>(null);
  const [nowClock, setNowClock] = useState<Date | null>(null);

  // Generic numeric / stats / random state
  const [n1, setN1] = useState(10000);
  const [n2, setN2] = useState(7.5);
  const [n3, setN3] = useState(10);
  const [n4, setN4] = useState(250);
  const [statsInput, setStatsInput] = useState('12, 18, 22, 24, 29, 31, 35, 42, 48');
  const [baseNum, setBaseNum] = useState('255');
  const [randResult, setRandResult] = useState('');
  const [pickerList, setPickerList] = useState('Alice\nBob\nCharlie\nDiana\nEthan');

  // Generate QR code live
  useEffect(() => {
    if (!['qr-generator', 'wifi-qr', 'vcard-qr', 'qr-scanner'].includes(slug)) return;
    QRCode.toDataURL(qrInput || ' ', { width: 320, margin: 2 }).then(setQrPng).catch(() => {});
    QRCode.toString(qrInput || ' ', { type: 'svg', margin: 2 }).then(setQrSvg).catch(() => {});
  }, [slug, qrInput]);

  // Set real "now" on mount (SSR rendered the fixed defaults above; avoids hydration mismatch)
  useEffect(() => {
    setEpochSec(Math.floor(Date.now() / 1000));
  }, []);

  // World clock tick
  useEffect(() => {
    if (slug !== 'world-clock' && slug !== 'timezone-converter') return;
    setNowClock(new Date());
    if (slug !== 'world-clock') return;
    const id = window.setInterval(() => setNowClock(new Date()), 1000);
    return () => clearInterval(id);
  }, [slug]);

  // Stopwatch / Timer / Pomodoro tick
  useEffect(() => {
    if (!running) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    const isCountDown = slug === 'timer' || slug === 'countdown-timer' || slug === 'pomodoro-timer';
    timerRef.current = window.setInterval(() => {
      setElapsedMs((ms) => (isCountDown ? Math.max(0, ms - 100) : ms + 100));
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, slug]);

  // 1. SCIENTIFIC CALCULATOR
  if (slug === 'scientific-calculator-pro' || slug === 'scientific-calculator') {
    const val = evalSciExpr(expr);
    const btns = ['7', '8', '9', '/', 'sin(', '4', '5', '6', '*', 'cos(', '1', '2', '3', '-', 'tan(', '0', '.', '(', ')', '+', '^', 'sqrt(', 'log10(', 'π', 'C'];
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
        <div className="card p-5 space-y-4">
          <div className="rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-4 text-right font-mono">
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              className="w-full bg-transparent text-right text-[18px] font-bold focus:outline-none"
            />
            <div className="mt-2 text-[32px] font-black text-[var(--ink)]">{val}</div>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {btns.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => (b === 'C' ? setExpr('') : setExpr((e) => e + b))}
                className="jk-btn py-3 font-mono text-[14px]"
              >
                {b}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setHistory((h) => [`${expr} = ${val}`, ...h].slice(0, 12))}
            className="jk-btn jk-btn-primary w-full py-2.5"
          >
            Save to History (= {val})
          </button>
        </div>
        <div className="card p-4 space-y-2">
          <div className="text-[13px] font-extrabold">History</div>
          {history.length === 0 ? (
            <p className="text-[12px] text-[var(--ink-3)]">Calculations appear here.</p>
          ) : (
            <ul className="space-y-1.5 font-mono text-[12px]">
              {history.map((h, i) => (
                <li key={i} className="rounded border border-[var(--line-soft)] bg-[var(--paper)] px-2.5 py-1.5">
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // 2. QR CODE & BARCODE
  if (['qr-generator', 'wifi-qr', 'vcard-qr', 'qr-scanner', 'barcode-generator', 'ean-barcode', 'upc-barcode'].includes(slug)) {
    const isBarcode = slug.includes('barcode');
    const bars = Array.from(qrInput || '123456789012').flatMap((ch, idx) => {
      const code = ch.charCodeAt(0);
      return [((code >> 4) & 3) + 1, ((code >> 2) & 3) + 1, (code & 3) + 1, (idx % 2) + 1];
    });
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="card p-5 space-y-3">
          <label className="block text-[13px] font-bold">
            {isBarcode ? 'Barcode Data / Digits' : 'QR Content (URL, Text, Wi-Fi, vCard)'}
            <textarea rows={6} value={qrInput} onChange={(e) => setQrInput(e.target.value)} className="jk-textarea mt-1.5 w-full p-3 font-mono text-[13px]" />
          </label>
          <div className="flex flex-wrap gap-2">
            {!isBarcode && qrPng && (
              <a href={qrPng} download="qrcode.png" className="jk-btn jk-btn-primary">
                <Download className="size-4" /> Download PNG
              </a>
            )}
            {!isBarcode && qrSvg && (
              <button type="button" onClick={() => copy(qrSvg)} className="jk-btn">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy SVG
              </button>
            )}
          </div>
        </div>
        <div className="card flex flex-col items-center justify-center p-6 bg-white">
          {isBarcode ? (
            <div className="text-center">
              <svg width="280" height="110" viewBox="0 0 280 110" className="mx-auto">
                <rect width="280" height="110" fill="#fff" />
                {(() => {
                  let x = 16;
                  return bars.map((w, i) => {
                    const rect = i % 2 === 0 ? <rect key={i} x={x} y={10} width={w * 1.4} height={74} fill="#111" /> : null;
                    x += w * 1.6;
                    return x < 268 ? rect : null;
                  });
                })()}
                <text x="140" y="102" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="bold" fill="#111">
                  {qrInput}
                </text>
              </svg>
            </div>
          ) : qrPng ? (
            <img src={qrPng} alt="QR Code" className="size-64 rounded-[8px] border border-[var(--edge)]" />
          ) : null}
        </div>
      </div>
    );
  }

  // 3. TEMPERATURE & UNIT CONVERTERS
  if (slug === 'temperature-converter') {
    const f = (tempC * 9) / 5 + 32;
    const k = tempC + 273.15;
    return (
      <div className="card p-6 space-y-5 max-w-xl">
        <label className="block text-[13px] font-bold">
          Celsius (&deg;C)
          <input type="number" value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-2 font-mono text-[18px]" />
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[['Celsius', `${tempC.toFixed(2)} °C`], ['Fahrenheit', `${f.toFixed(2)} °F`], ['Kelvin', `${k.toFixed(2)} K`]].map(([l, v]) => (
            <div key={l} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3.5">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">{l}</div>
              <div className="mt-1 font-mono text-[20px] font-black">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (['unit-converter', 'length-converter', 'weight-converter', 'speed-converter', 'area-converter', 'volume-converter', 'bytes-converter'].includes(slug)) {
    const grp = UNIT_GROUPS[unitGroup] || UNIT_GROUPS.length;
    const keys = Object.keys(grp.units);
    const fU = keys.includes(fromUnit) ? fromUnit : keys[0];
    const tU = keys.includes(toUnit) ? toUnit : keys[1];
    const base = unitVal * grp.units[fU];
    const converted = base / grp.units[tU];

    return (
      <div className="card p-6 space-y-5 max-w-2xl">
        {slug === 'unit-converter' && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(UNIT_GROUPS).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setUnitGroup(k);
                  const ks = Object.keys(v.units);
                  setFromUnit(ks[0]);
                  setToUnit(ks[1]);
                }}
                className={`jk-btn text-[12px] ${unitGroup === k ? 'jk-btn-primary' : ''}`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-[12px] font-bold">Value<input type="number" value={unitVal} onChange={(e) => setUnitVal(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-2 font-mono" /></label>
          <label className="text-[12px] font-bold">From<select value={fU} onChange={(e) => setFromUnit(e.target.value)} className="jk-select mt-1 w-full px-2.5 py-2">{keys.map((k) => <option key={k}>{k}</option>)}</select></label>
          <label className="text-[12px] font-bold">To<select value={tU} onChange={(e) => setToUnit(e.target.value)} className="jk-select mt-1 w-full px-2.5 py-2">{keys.map((k) => <option key={k}>{k}</option>)}</select></label>
        </div>
        <div className="rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-5 text-center">
          <div className="text-[12px] font-bold text-[var(--ink-3)]">{unitVal} {fU} =</div>
          <div className="mt-1 font-mono text-[32px] font-black">{Number(converted.toPrecision(8))} {tU}</div>
        </div>
      </div>
    );
  }

  // 4. STOPWATCH / TIMER / POMODORO / WORLD CLOCK
  if (['stopwatch', 'timer', 'countdown-timer', 'pomodoro-timer'].includes(slug)) {
    const totalSec = Math.floor(elapsedMs / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const tenths = Math.floor((elapsedMs % 1000) / 100);
    const fmt = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
    return (
      <div className="card p-8 max-w-lg text-center space-y-5">
        <div className="font-mono text-[48px] font-black tracking-tight">{fmt}</div>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setRunning((r) => !r)} className="jk-btn jk-btn-primary px-6 py-2.5">
            {running ? <Pause className="size-4" /> : <Play className="size-4" />} {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsedMs(slug === 'pomodoro-timer' ? 25 * 60000 : slug === 'stopwatch' ? 0 : 5 * 60000);
            }}
            className="jk-btn px-5 py-2.5"
          >
            <RotateCcw className="size-4" /> Reset
          </button>
        </div>
      </div>
    );
  }

  if (slug === 'world-clock' || slug === 'timezone-converter') {
    const zones = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Kolkata', 'Australia/Sydney'];
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {zones.map((tz) => (
          <div key={tz} className="card p-4">
            <div className="text-[12px] font-bold text-[var(--ink-3)]">{tz}</div>
            <div className="mt-1 font-mono text-[22px] font-black">
              {nowClock ? nowClock.toLocaleTimeString('en-GB', { timeZone: tz }) : '—'}
            </div>
            <div className="text-[11.5px] text-[var(--ink-3)]">
              {nowClock ? nowClock.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }) : '—'}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 5. TIMESTAMPS & DATES
  if (['timestamp-converter', 'unix-timestamp', 'iso-8601-formatter', 'relative-time', 'week-number', 'date-difference', 'working-days', 'add-days', 'time-calculator', 'duration-calculator', 'age-calculator'].includes(slug)) {
    const dObj = new Date(epochSec * 1000);
    const d1 = new Date(dateA);
    const d2 = new Date(dateB);
    const diffDays = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    const added = new Date(d1.getTime() + addDaysVal * 86400000);
    let workDays = 0;
    const step = diffDays >= 0 ? 1 : -1;
    for (let i = 0; i <= Math.min(4000, Math.abs(diffDays)); i++) {
      const cur = new Date(d1.getTime() + i * step * 86400000);
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) workDays++;
    }
    const startOfYear = new Date(dObj.getFullYear(), 0, 1);
    const weekNum = Math.ceil(((dObj.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);

    return (
      <div className="card p-6 space-y-5 max-w-2xl">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-[12px] font-bold">
            Unix Epoch (seconds)
            <input type="number" value={epochSec} onChange={(e) => setEpochSec(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-1.5 font-mono" />
          </label>
          <label className="text-[12px] font-bold">
            Date A
            <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="jk-input mt-1 w-full px-3 py-1.5" />
          </label>
          <label className="text-[12px] font-bold">
            Date B
            <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="jk-input mt-1 w-full px-3 py-1.5" />
          </label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['ISO 8601 (UTC)', isNaN(dObj.getTime()) ? 'Invalid' : dObj.toISOString()],
            ['Local Date/Time', isNaN(dObj.getTime()) ? 'Invalid' : dObj.toLocaleString('en-US')],
            ['ISO Week Number', `Week ${weekNum}`],
            ['Difference (A → B)', `${diffDays} days (${workDays} working days)`],
            ['A + Offset Days', added.toISOString().slice(0, 10)],
            ['Approx Years', `${(Math.abs(diffDays) / 365.25).toFixed(2)} years`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
              <div className="mt-1 font-mono text-[14px] font-extrabold">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setEpochSec(Math.floor(Date.now() / 1000))} className="jk-btn jk-btn-primary text-[12px]">
            Set to Now
          </button>
          <label className="flex items-center gap-2 text-[12px] font-bold">
            Offset days:
            <input type="number" value={addDaysVal} onChange={(e) => setAddDaysVal(Number(e.target.value))} className="jk-input w-20 px-2 py-1" />
          </label>
        </div>
      </div>
    );
  }

  // 6. RANDOM TOOLS (Number, Color, Name, Picker, Dice & Coin)
  if (['random-number', 'random-color', 'random-name', 'random-picker', 'dice-roller'].includes(slug)) {
    const roll = () => {
      if (slug === 'random-color') {
        const hex = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
        setRandResult(hex);
      } else if (slug === 'random-name') {
        const a = ['Nova', 'Atlas', 'Luna', 'Orion', 'Maya', 'Kai', 'Sora', 'Leo', 'Aria', 'Zane'];
        const b = ['Chen', 'Patel', 'Kowalski', 'Silva', 'Nguyen', 'Lindqvist', 'Moreau', 'Sato'];
        setRandResult(`${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]}`);
      } else if (slug === 'random-picker') {
        const items = pickerList.split('\n').map((s) => s.trim()).filter(Boolean);
        setRandResult(items[Math.floor(Math.random() * items.length)] || 'Add items');
      } else if (slug === 'dice-roller') {
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        const coin = Math.random() > 0.5 ? 'Heads' : 'Tails';
        setRandResult(`2d6: ${d1} + ${d2} = ${d1 + d2}  |  Coin: ${coin}`);
      } else {
        setRandResult(String(Math.floor(Math.random() * (Math.max(1, n1))) + 1));
      }
    };
    return (
      <div className="card p-6 space-y-4 max-w-xl">
        {slug === 'random-picker' && (
          <textarea rows={5} value={pickerList} onChange={(e) => setPickerList(e.target.value)} className="jk-textarea w-full p-3" />
        )}
        {slug === 'random-number' && (
          <label className="block text-[12.5px] font-bold">Max value<input type="number" value={n1} onChange={(e) => setN1(Number(e.target.value))} className="jk-input mt-1 w-40 px-3 py-1.5" /></label>
        )}
        <button type="button" onClick={roll} className="jk-btn jk-btn-primary">
          <Dices className="size-4" /> Generate / Roll
        </button>
        {randResult && (
          <div className="flex items-center gap-4 rounded-[10px] border border-[var(--edge)] bg-[var(--paper)] p-5">
            {slug === 'random-color' && <span className="size-12 rounded-[8px] border border-[var(--edge)]" style={{ backgroundColor: randResult }} />}
            <span className="font-mono text-[26px] font-black">{randResult}</span>
          </div>
        )}
      </div>
    );
  }

  // 7. STATISTICS / AVERAGE / STD DEV / PERCENTILE
  if (['statistics-calculator', 'standard-deviation', 'percentile-calculator', 'average-calculator', 'weighted-average'].includes(slug)) {
    const nums = statsInput.split(/[\s,;]+/).map(Number).filter((x) => !isNaN(x)).sort((a, b) => a - b);
    const sum = nums.reduce((s, x) => s + x, 0);
    const mean = nums.length ? sum / nums.length : 0;
    const median = nums.length ? (nums.length % 2 ? nums[Math.floor(nums.length / 2)] : (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2) : 0;
    const variance = nums.length ? nums.reduce((s, x) => s + (x - mean) ** 2, 0) / nums.length : 0;
    const std = Math.sqrt(variance);
    const p90 = nums.length ? nums[Math.min(nums.length - 1, Math.floor(nums.length * 0.9))] : 0;
    return (
      <div className="card p-6 space-y-4 max-w-2xl">
        <label className="block text-[13px] font-bold">
          Numbers (comma or space separated)
          <textarea rows={3} value={statsInput} onChange={(e) => setStatsInput(e.target.value)} className="jk-textarea mt-1 w-full p-3 font-mono" />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Count', String(nums.length)],
            ['Sum', sum.toFixed(2)],
            ['Mean', mean.toFixed(4)],
            ['Median', median.toFixed(4)],
            ['Std Dev (σ)', std.toFixed(4)],
            ['Variance', variance.toFixed(4)],
            ['Min / Max', nums.length ? `${nums[0]} / ${nums[nums.length - 1]}` : '—'],
            ['90th Percentile', p90.toFixed(2)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
              <div className="mt-1 font-mono text-[16px] font-black">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8. NUMBER BASE / ROMAN / WORDS
  if (['number-base-converter', 'roman-numerals', 'number-to-words', 'amount-in-words'].includes(slug)) {
    const val = parseInt(baseNum, 10) || 0;
    return (
      <div className="card p-6 space-y-4 max-w-2xl">
        <label className="block text-[13px] font-bold">
          Number
          <input value={baseNum} onChange={(e) => setBaseNum(e.target.value)} className="jk-input mt-1 w-full px-3 py-2 font-mono text-[18px]" />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['Binary (Base 2)', val.toString(2)],
            ['Octal (Base 8)', val.toString(8)],
            ['Hexadecimal (Base 16)', val.toString(16).toUpperCase()],
            ['Roman Numerals', toRoman(val)],
            ['Words', numberToWords(val)],
            ['Cheque Amount', `${numberToWords(val)} dollars and 00/100`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3.5">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
              <div className="mt-1 font-mono text-[14px] font-extrabold capitalize">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 9. ALL REMAINING MATH, FINANCE, HEALTH & EVERYDAY CALCULATORS
  const calc = useMemo(() => {
    switch (slug) {
      case 'compound-interest':
      case 'sip-calculator':
      case 'savings-goal':
      case 'inflation-calculator': {
        const r = n2 / 100;
        const fvPrincipal = n1 * Math.pow(1 + r, n3);
        const fvMonthly = r > 0 ? n4 * ((Math.pow(1 + r / 12, n3 * 12) - 1) / (r / 12)) : n4 * n3 * 12;
        const total = fvPrincipal + fvMonthly;
        const contrib = n1 + n4 * n3 * 12;
        return {
          labels: ['Initial Amount ($)', 'Annual Rate (%)', 'Years', 'Monthly Contribution ($)'],
          results: [
            ['Future Value', `$${total.toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Total Contributions', `$${contrib.toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Total Interest Earned', `$${(total - contrib).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Rule of 72 Doubling', `${n2 > 0 ? (72 / n2).toFixed(1) : '∞'} years`],
          ],
        };
      }
      case 'simple-interest': {
        const interest = (n1 * n2 * n3) / 100;
        return {
          labels: ['Principal ($)', 'Annual Rate (%)', 'Years', ''],
          results: [
            ['Simple Interest', `$${interest.toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Total Amount', `$${(n1 + interest).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
          ],
        };
      }
      case 'loan-calculator':
      case 'mortgage-calculator':
      case 'emi-calculator': {
        const r = n2 / 100 / 12;
        const m = Math.max(1, n3 * 12);
        const emi = r > 0 ? (n1 * r * Math.pow(1 + r, m)) / (Math.pow(1 + r, m) - 1) : n1 / m;
        const totalPay = emi * m;
        return {
          labels: ['Loan Amount ($)', 'Interest Rate (% / yr)', 'Term (Years)', ''],
          results: [
            ['Monthly Payment (EMI)', `$${emi.toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Total Payment', `$${totalPay.toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Total Interest', `$${(totalPay - n1).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
          ],
        };
      }
      case 'cagr-calculator': {
        const cagr = n1 > 0 && n3 > 0 ? (Math.pow(n2 / n1, 1 / n3) - 1) * 100 : 0;
        return {
          labels: ['Beginning Value', 'Ending Value', 'Years', ''],
          results: [['CAGR', `${cagr.toFixed(2)}%`], ['Absolute Growth', `${n1 ? (((n2 - n1) / n1) * 100).toFixed(2) : 0}%`]],
        };
      }
      case 'bmi-calculator':
      case 'calorie-calculator': {
        const wt = n1 > 300 ? 70 : n1;
        const ht = n2 < 50 ? 175 : n2;
        const bmi = wt / Math.pow(ht / 100, 2);
        const tdee = (10 * wt + 6.25 * ht - 5 * 30 + 5) * 1.55;
        return {
          labels: ['Weight (kg)', 'Height (cm)', 'Age', ''],
          results: [
            ['BMI', bmi.toFixed(1)],
            ['Category', bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'],
            ['Est. Daily Calories (TDEE)', `${Math.round(tdee)} kcal/day`],
          ],
        };
      }
      case 'aspect-ratio':
      case 'dpi-calculator':
      case 'resolution-calculator': {
        const g = gcd(n1, n2);
        return {
          labels: ['Width (px)', 'Height (px)', 'DPI', ''],
          results: [
            ['Aspect Ratio', `${Math.round(n1 / g)}:${Math.round(n2 / g)}`],
            ['Total Pixels', `${((n1 * n2) / 1e6).toFixed(2)} MP`],
            ['Print Size (inches)', `${(n1 / Math.max(1, n3)).toFixed(2)}" × ${(n2 / Math.max(1, n3)).toFixed(2)}"`],
          ],
        };
      }
      case 'prime-checker':
      case 'gcd-lcm':
      case 'factorial-calculator':
      case 'exponent-calculator':
      case 'logarithm-calculator':
      case 'modulo-calculator':
      case 'quadratic-solver':
      case 'fraction-calculator': {
        const g = gcd(n1, n2);
        const lcm = Math.abs(Math.round(n1 * n2)) / g;
        const disc = n2 * n2 - 4 * n1 * n3;
        return {
          labels: ['Value A', 'Value B', 'Value C', ''],
          results: [
            ['A is Prime?', isPrime(n1) ? 'Yes — Prime' : 'No — Composite'],
            ['GCD / LCM (A, B)', `GCD: ${g} · LCM: ${Math.round(lcm)}`],
            ['A! (Factorial)', factorial(Math.min(170, Math.abs(n1)))],
            ['A ^ B / Mod', `Pow: ${Math.pow(n1, Math.min(10, n2)).toLocaleString('en-US')} · Mod: ${n2 ? n1 % n2 : 0}`],
            ['log10(A) / ln(A)', n1 > 0 ? `${Math.log10(n1).toFixed(4)} / ${Math.log(n1).toFixed(4)}` : '—'],
            ['Quadratic Δ (Ax²+Bx+C)', disc >= 0 && n1 !== 0 ? `x₁=${((-n2 + Math.sqrt(disc)) / (2 * n1)).toFixed(3)}, x₂=${((-n2 - Math.sqrt(disc)) / (2 * n1)).toFixed(3)}` : `Δ = ${disc}`],
          ],
        };
      }
      default:
        return {
          labels: ['Amount / Value A', 'Percentage / Rate B (%)', 'People / Units C', ''],
          results: [
            ['B% of A', ((n1 * n2) / 100).toFixed(2)],
            ['A + B% (Tax / Tip)', (n1 * (1 + n2 / 100)).toFixed(2)],
            ['A - B% (Discount)', (n1 * (1 - n2 / 100)).toFixed(2)],
            ['Per Person / Unit (÷ C)', (n1 / Math.max(1, n3)).toFixed(2)],
            ['% Change (A → B)', `${n1 ? (((n2 - n1) / n1) * 100).toFixed(2) : 0}%`],
          ],
        };
    }
  }, [slug, n1, n2, n3, n4]);

  return (
    <div className="card p-6 space-y-5 max-w-2xl">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {calc.labels[0] && (
          <label className="text-[12px] font-bold">{calc.labels[0]}<input type="number" value={n1} onChange={(e) => setN1(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-1.5 font-mono" /></label>
        )}
        {calc.labels[1] && (
          <label className="text-[12px] font-bold">{calc.labels[1]}<input type="number" value={n2} onChange={(e) => setN2(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-1.5 font-mono" /></label>
        )}
        {calc.labels[2] && (
          <label className="text-[12px] font-bold">{calc.labels[2]}<input type="number" value={n3} onChange={(e) => setN3(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-1.5 font-mono" /></label>
        )}
        {calc.labels[3] && (
          <label className="text-[12px] font-bold">{calc.labels[3]}<input type="number" value={n4} onChange={(e) => setN4(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-1.5 font-mono" /></label>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {calc.results.map(([k, v]) => (
          <div key={k} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-4">
            <div className="text-[11.5px] font-bold text-[var(--ink-3)]">{k}</div>
            <div className="mt-1 font-mono text-[20px] font-black">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
