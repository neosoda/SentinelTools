'use client';

import { svgToDataUrl } from '@/lib/sanitize';
import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Download, Upload } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function relLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(c1: string, c2: string): number {
  const l1 = relLuminance(c1);
  const l2 = relLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="240" height="160">
  <rect x="8" y="8" width="224" height="144" rx="18" fill="#a9b5ef" stroke="#2a2723" stroke-width="3"/>
  <circle cx="80" cy="72" r="28" fill="#f6dc84" stroke="#2a2723" stroke-width="3"/>
  <path d="M24 136 L98 76 L148 112 L182 88 L216 136 Z" fill="#fdfcf9" stroke="#2a2723" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

export function DesignEngine({ tool, initialFile, initialText }: ToolEngineProps) {
  const slug = tool.slug;
  const [copied, setCopied] = useState(false);
  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  // Color state
  const [color1, setColor1] = useState('#3554f5');
  const [color2, setColor2] = useState('#f6dc84');
  const [color3, setColor3] = useState('#f2c0d6');
  const [bgHex, setBgHex] = useState('#fdfcf9');

  // CSS Generator state
  const [angle, setAngle] = useState(135);
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(12);
  const [shadowBlur, setShadowBlur] = useState(28);
  const [shadowSpread, setShadowSpread] = useState(-4);
  const [shadowOpacity, setShadowOpacity] = useState(22);
  const [radii, setRadii] = useState([24, 24, 24, 24]);

  // Typography / Layout calculators
  const [basePx, setBasePx] = useState(16);
  const [pxInput, setPxInput] = useState(24);
  const [minSize, setMinSize] = useState(18);
  const [maxSize, setMaxSize] = useState(48);
  const [scaleRatio, setScaleRatio] = useState(1.25);
  const [fontName, setFontName] = useState('Inter Variable');
  const [fontPreviewText, setFontPreviewText] = useState('The quick brown fox jumps over 13 lazy dogs.');

  // SVG tools
  const [svgCode, setSvgCode] = useState(initialText || SAMPLE_SVG);
  const [pngScale, setPngScale] = useState(2);
  const fontInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialFile && initialFile.name.toLowerCase().endsWith('.svg')) {
      initialFile.text().then(setSvgCode);
    }
  }, [initialFile]);

  // 1. SVG TOOLS
  if (slug.startsWith('svg-')) {
    const optimized = svgCode
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();

    const exportSvgToPng = () => {
      const img = new Image();
      const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
      const u = URL.createObjectURL(blob);
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = (img.width || 400) * pngScale;
        c.height = (img.height || 300) * pngScale;
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          if (b) {
            const dl = URL.createObjectURL(b);
            const a = document.createElement('a');
            a.href = dl;
            a.download = 'converted.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(dl), 1000);
          }
        }, 'image/png');
        URL.revokeObjectURL(u);
      };
      img.src = u;
    };

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">SVG Source ({svgCode.length} bytes)</span>
            <span className="text-[11.5px] font-bold text-[var(--success)]">
              Optimized: {optimized.length} bytes ({Math.round((1 - optimized.length / Math.max(1, svgCode.length)) * 100)}% saved)
            </span>
          </div>
          <textarea rows={12} value={svgCode} onChange={(e) => setSvgCode(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[12px]" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSvgCode(optimized)} className="jk-btn">Minify / Optimize</button>
            <button type="button" onClick={() => copy(optimized)} className="jk-btn">{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy SVG</button>
            <button type="button" onClick={exportSvgToPng} className="jk-btn jk-btn-primary">
              <Download className="size-3.5" /> Export PNG ({pngScale}x)
            </button>
          </div>
        </div>

        <div className="card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">Preview</span>
            <label className="flex items-center gap-1.5 text-[12px] font-bold">
              PNG Scale
              <select value={pngScale} onChange={(e) => setPngScale(Number(e.target.value))} className="jk-select px-2 py-0.5 text-[12px]">
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={4}>4x</option>
              </select>
            </label>
          </div>
          <div className="checker flex min-h-[260px] items-center justify-center rounded-[8px] border border-[var(--edge)] p-6">
            {/* <img> + data URL : le SVG est rendu comme image inerte (aucun script/événement exécutable) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={svgToDataUrl(svgCode)} alt="SVG preview" className="max-h-[420px] max-w-full" />
          </div>
        </div>
      </div>
    );
  }

  // 2. COLOR PICKER / PALETTE / CONTRAST / COLOR BLINDNESS
  if (['color-tools', 'palette-generator', 'contrast-checker', 'color-blindness-simulator'].includes(slug)) {
    const [r, g, b] = hexToRgb(color1);
    const [h, s, l] = rgbToHsl(r, g, b);
    const ratio = contrastRatio(color1, bgHex);
    const shades = [92, 82, 70, 58, 46, 35, 25, 16].map((lum) => hslToHex(h, s, lum));
    const harmonies = [
      ['Complementary', hslToHex(h + 180, s, l)],
      ['Analogous -30°', hslToHex(h - 30, s, l)],
      ['Analogous +30°', hslToHex(h + 30, s, l)],
      ['Triadic 1', hslToHex(h + 120, s, l)],
      ['Triadic 2', hslToHex(h + 240, s, l)],
    ];

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="card p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="h-16 w-20 cursor-pointer rounded-[8px] border border-[var(--edge)]" />
              <div className="space-y-1 flex-1">
                <label className="text-[12px] font-bold">Foreground / Primary HEX</label>
                <input value={color1} onChange={(e) => setColor1(e.target.value)} className="jk-input w-full px-3 py-1.5 font-mono font-bold" />
              </div>
              {slug === 'contrast-checker' && (
                <>
                  <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="h-16 w-20 cursor-pointer rounded-[8px] border border-[var(--edge)]" />
                  <div className="space-y-1 flex-1">
                    <label className="text-[12px] font-bold">Background HEX</label>
                    <input value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="jk-input w-full px-3 py-1.5 font-mono font-bold" />
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono text-[12.5px]">
              {[
                ['HEX', color1.toUpperCase()],
                ['RGB', `rgb(${r}, ${g}, ${b})`],
                ['HSL', `hsl(${h}deg ${s}% ${l}%)`],
                ['OKLCH (approx)', `oklch(${(l * 0.95).toFixed(0)}% ${(s * 0.0028).toFixed(3)} ${h})`],
              ].map(([k, v]) => (
                <button key={k} type="button" onClick={() => copy(v)} className="flex items-center justify-between rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] px-3 py-2 text-left hover:bg-[var(--hover)]">
                  <span><strong className="text-[var(--ink-3)] me-2">{k}</strong>{v}</span>
                  <Copy className="size-3.5 text-[var(--ink-3)]" />
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <div
              className="rounded-[10px] border border-[var(--edge)] p-6"
              style={{ backgroundColor: bgHex, color: color1 }}
            >
              <div className="text-[26px] font-extrabold">Contrast &amp; Live Sample</div>
              <p className="mt-1 text-[14px]">Body text legibility preview at 14px regular weight.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold">
              <span className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] px-3 py-1 font-mono text-[15px] font-black">
                {ratio.toFixed(2)} : 1
              </span>
              <span className={`rounded px-2.5 py-1 ${ratio >= 4.5 ? 'bg-[var(--success-soft)] text-[var(--success)]' : 'bg-[var(--danger-soft)] text-[var(--danger)]'}`}>
                WCAG AA {ratio >= 4.5 ? 'PASS' : 'FAIL'}
              </span>
              <span className={`rounded px-2.5 py-1 ${ratio >= 7 ? 'bg-[var(--success-soft)] text-[var(--success)]' : 'bg-[var(--warning-soft)] text-[var(--warning)]'}`}>
                WCAG AAA {ratio >= 7 ? 'PASS' : 'FAIL'}
              </span>
            </div>
          </div>
        </div>

        {/* Shades & Harmonies */}
        <div className="card p-5 space-y-4">
          <div className="text-[13.5px] font-extrabold">Tints &amp; Shades Scale (click to copy)</div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {shades.map((hex) => (
              <button key={hex} type="button" onClick={() => copy(hex)} className="space-y-1 text-center">
                <div className="h-12 rounded-[6px] border border-[var(--edge)]" style={{ backgroundColor: hex }} />
                <div className="font-mono text-[10.5px] font-bold">{hex}</div>
              </button>
            ))}
          </div>
          <div className="text-[13.5px] font-extrabold pt-2">Color Harmonies</div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {harmonies.map(([lbl, hex]) => (
              <button key={lbl} type="button" onClick={() => copy(hex)} className="rounded-[8px] border border-[var(--edge)] p-2 text-left hover:bg-[var(--hover)]">
                <div className="h-10 rounded-[5px] border border-[var(--edge)]" style={{ backgroundColor: hex }} />
                <div className="mt-1.5 text-[11px] font-bold text-[var(--ink-3)]">{lbl}</div>
                <div className="font-mono text-[12px] font-extrabold">{hex}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. TYPOGRAPHY / SPACING / PX-REM / CLAMP / FONT TOOLS
  if (
    [
      'clamp-generator',
      'responsive-font-calculator',
      'type-scale',
      'font-pairing',
      'font-inspector',
      'spacing-calculator',
      'px-to-rem',
      'viewport-calculator',
      'grid-calculator',
      'golden-ratio',
    ].includes(slug)
  ) {
    const slope = ((maxSize - minSize) / (1280 - 375)) * 100;
    const intercept = minSize - (slope / 100) * 375;
    const clampCss = `clamp(${(minSize / 16).toFixed(3)}rem, ${(intercept / 16).toFixed(3)}rem + ${slope.toFixed(2)}vw, ${(maxSize / 16).toFixed(3)}rem)`;

    const loadCustomFont = async (f: File) => {
      const buf = await f.arrayBuffer();
      const customName = f.name.replace(/\.[^.]+$/, '');
      const face = new FontFace(customName, buf);
      await face.load();
      document.fonts.add(face);
      setFontName(customName);
    };

    return (
      <div className="space-y-5">
        <div className="card p-5 space-y-4">
          {slug === 'font-inspector' && (
            <div className="flex flex-wrap items-center gap-3">
              <input ref={fontInputRef} type="file" accept=".woff2,.woff,.ttf,.otf" className="hidden" onChange={(e) => e.target.files?.[0] && loadCustomFont(e.target.files[0])} />
              <button type="button" onClick={() => fontInputRef.current?.click()} className="jk-btn jk-btn-primary">
                <Upload className="size-4" /> Load Font File (.woff2 / .ttf / .otf)
              </button>
              <span className="text-[13px] font-bold">Active font: {fontName}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="text-[12px] font-bold">
              Base (px)
              <input type="number" value={basePx} onChange={(e) => setBasePx(Number(e.target.value) || 16)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
            </label>
            <label className="text-[12px] font-bold">
              Value (px)
              <input type="number" value={pxInput} onChange={(e) => setPxInput(Number(e.target.value) || 24)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
            </label>
            <label className="text-[12px] font-bold">
              Min Size (px)
              <input type="number" value={minSize} onChange={(e) => setMinSize(Number(e.target.value) || 16)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
            </label>
            <label className="text-[12px] font-bold">
              Max Size (px)
              <input type="number" value={maxSize} onChange={(e) => setMaxSize(Number(e.target.value) || 48)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3.5">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">rem / em</div>
              <div className="mt-1 font-mono text-[22px] font-black">{(pxInput / basePx).toFixed(4)}rem</div>
            </div>
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3.5">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">Golden Ratio (1.618)</div>
              <div className="mt-1 font-mono text-[22px] font-black">{(pxInput * 1.618).toFixed(1)}px</div>
            </div>
            <div className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3.5">
              <div className="text-[11px] font-bold text-[var(--ink-3)]">8px Grid Nearest</div>
              <div className="mt-1 font-mono text-[22px] font-black">{Math.round(pxInput / 8) * 8}px</div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[8px] border border-[var(--edge)] bg-[#181715] px-4 py-3 font-mono text-[13px] text-[#f5f2ea]">
            <code>font-size: {clampCss};</code>
            <button type="button" onClick={() => copy(`font-size: ${clampCss};`)} className="jk-btn text-[11.5px] py-1">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <input value={fontPreviewText} onChange={(e) => setFontPreviewText(e.target.value)} className="jk-input w-full px-3 py-1.5" />
            {[0, 1, 2, 3, 4].map((step) => {
              const sz = Math.round(basePx * Math.pow(scaleRatio, step));
              return (
                <div key={step} className="flex items-baseline gap-4 border-b border-[var(--line-soft)] pb-2">
                  <span className="w-16 shrink-0 font-mono text-[11.5px] font-bold text-[var(--ink-3)]">{sz}px</span>
                  <span style={{ fontSize: `${sz}px`, fontFamily: fontName }} className="truncate font-bold leading-tight">
                    {fontPreviewText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 4. CSS VISUAL GENERATORS (Gradient, Shadow, Border Radius, Glass, Neu, Brutal, Button, Blob, Pattern)
  const cssCode =
    slug === 'gradient-generator'
      ? `background: ${
          gradType === 'linear'
            ? `linear-gradient(${angle}deg, ${color1}, ${color3}, ${color2})`
            : gradType === 'radial'
            ? `radial-gradient(circle, ${color1}, ${color3}, ${color2})`
            : `conic-gradient(from ${angle}deg, ${color1}, ${color3}, ${color2}, ${color1})`
        };`
      : slug === 'css-shadow'
      ? `box-shadow: ${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px rgba(42, 39, 35, ${(shadowOpacity / 100).toFixed(2)});`
      : slug === 'text-shadow-generator'
      ? `text-shadow: ${shadowX}px ${shadowY}px ${shadowBlur}px rgba(42, 39, 35, ${(shadowOpacity / 100).toFixed(2)});`
      : slug === 'border-radius'
      ? `border-radius: ${radii[0]}px ${radii[1]}px ${radii[2]}px ${radii[3]}px;`
      : slug === 'glassmorphism-generator'
      ? `background: rgba(255, 255, 255, 0.28);\nbackdrop-filter: blur(${Math.max(4, shadowBlur / 2)}px);\nborder: 1px solid rgba(255, 255, 255, 0.45);\nborder-radius: ${radii[0]}px;`
      : slug === 'neumorphism-generator'
      ? `background: #efebe3;\nborder-radius: ${radii[0]}px;\nbox-shadow: 10px 10px 20px #cfc9be, -10px -10px 20px #ffffff;`
      : slug === 'neo-brutalism-generator'
      ? `background: ${color2};\nborder: 2px solid #111111;\nborder-radius: 8px;\nbox-shadow: 5px 5px 0 #111111;`
      : slug === 'css-pattern-generator' || slug === 'css-noise-generator'
      ? `background-color: #fdfcf9;\nbackground-image: radial-gradient(${color1} 1.5px, transparent 1.5px);\nbackground-size: 18px 18px;`
      : `background: ${color1};\ncolor: #ffffff;\npadding: 12px 24px;\nborder-radius: ${radii[0]}px;\nfont-weight: 700;\nbox-shadow: ${shadowX}px ${shadowY}px ${shadowBlur}px rgba(0,0,0,0.2);`;

  const previewStyle: React.CSSProperties =
    slug === 'gradient-generator'
      ? {
          background:
            gradType === 'linear'
              ? `linear-gradient(${angle}deg, ${color1}, ${color3}, ${color2})`
              : gradType === 'radial'
              ? `radial-gradient(circle, ${color1}, ${color3}, ${color2})`
              : `conic-gradient(from ${angle}deg, ${color1}, ${color3}, ${color2}, ${color1})`,
        }
      : slug === 'css-shadow'
      ? { boxShadow: `${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px rgba(42,39,35,${shadowOpacity / 100})`, background: 'var(--surface)' }
      : slug === 'border-radius'
      ? { borderRadius: `${radii[0]}px ${radii[1]}px ${radii[2]}px ${radii[3]}px`, background: color1 }
      : slug === 'glassmorphism-generator'
      ? { background: 'rgba(255,255,255,0.32)', backdropFilter: `blur(${Math.max(4, shadowBlur / 2)}px)`, border: '1px solid rgba(255,255,255,0.5)', borderRadius: `${radii[0]}px` }
      : slug === 'neumorphism-generator'
      ? { background: '#efebe3', borderRadius: `${radii[0]}px`, boxShadow: '10px 10px 20px #cfc9be, -10px -10px 20px #ffffff' }
      : slug === 'neo-brutalism-generator'
      ? { background: color2, border: '2px solid #111', borderRadius: '8px', boxShadow: '5px 5px 0 #111', color: '#111' }
      : slug === 'css-pattern-generator' || slug === 'css-noise-generator'
      ? { backgroundColor: '#fdfcf9', backgroundImage: `radial-gradient(${color1} 1.5px, transparent 1.5px)`, backgroundSize: '18px 18px' }
      : { background: color1, color: '#fff', borderRadius: `${radii[0]}px` };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
      <div className="card p-6 space-y-4">
        <div
          className="flex h-[280px] items-center justify-center rounded-[12px] border border-[var(--edge)] p-6"
          style={
            slug === 'glassmorphism-generator'
              ? { background: `linear-gradient(135deg, ${color1}, ${color3}, ${color2})` }
              : { background: 'var(--paper)' }
          }
        >
          {slug === 'css-blob-generator' ? (
            <svg viewBox="0 0 200 200" className="h-52 w-52">
              <path
                fill={color1}
                d="M44.7,-64.2C57.6,-55.1,67.5,-42,72.9,-27.2C78.3,-12.4,79.2,4.1,74.1,18.7C69,33.3,58,46,44.7,55.9C31.4,65.8,15.7,72.9,-0.5,73.6C-16.7,74.3,-33.4,68.6,-46.4,58.4C-59.4,48.2,-68.7,33.6,-73.2,17.5C-77.7,1.4,-77.4,-16.2,-70.3,-30.8C-63.2,-45.4,-49.3,-57,-34.7,-65.4C-20.1,-73.8,-5,-79,9.6,-77.5C24.2,-76,31.8,-73.3,44.7,-64.2Z"
                transform="translate(100 100)"
              />
            </svg>
          ) : (
            <div
              className="flex h-40 w-64 items-center justify-center border border-[var(--edge)] font-extrabold text-[18px]"
              style={previewStyle}
            >
              {slug === 'text-shadow-generator' ? (
                <span style={{ textShadow: `${shadowX}px ${shadowY}px ${shadowBlur}px rgba(0,0,0,${shadowOpacity / 100})` }}>
                  SentinelTools Shadow
                </span>
              ) : (
                'Preview'
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">Generated CSS</span>
            <button type="button" onClick={() => copy(cssCode)} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy CSS
            </button>
          </div>
          <pre className="overflow-auto rounded-[8px] border border-[var(--edge)] bg-[#181715] p-4 font-mono text-[12.5px] text-[#f5f2ea]">
            {cssCode}
          </pre>
        </div>
      </div>

      <div className="card p-5 space-y-4 h-fit">
        <div className="text-[14px] font-extrabold border-b border-[var(--edge)] pb-2">Parameters</div>
        <div className="flex gap-3">
          <label className="text-[11.5px] font-bold">C1 <input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="block mt-1" /></label>
          <label className="text-[11.5px] font-bold">C2 <input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} className="block mt-1" /></label>
          <label className="text-[11.5px] font-bold">C3 <input type="color" value={color3} onChange={(e) => setColor3(e.target.value)} className="block mt-1" /></label>
        </div>
        {slug === 'gradient-generator' && (
          <div className="space-y-2">
            <select value={gradType} onChange={(e) => setGradType(e.target.value as typeof gradType)} className="jk-select w-full px-2.5 py-1.5">
              <option value="linear">Linear Gradient</option>
              <option value="radial">Radial Gradient</option>
              <option value="conic">Conic Gradient</option>
            </select>
            <label className="block text-[12px] font-bold">
              Angle ({angle}&deg;)
              <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
            </label>
          </div>
        )}
        <label className="block text-[12px] font-bold">
          Offset X ({shadowX}px)
          <input type="range" min={-40} max={40} value={shadowX} onChange={(e) => setShadowX(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block text-[12px] font-bold">
          Offset Y ({shadowY}px)
          <input type="range" min={-40} max={40} value={shadowY} onChange={(e) => setShadowY(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block text-[12px] font-bold">
          Blur ({shadowBlur}px)
          <input type="range" min={0} max={80} value={shadowBlur} onChange={(e) => setShadowBlur(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block text-[12px] font-bold">
          Corner Radius ({radii[0]}px)
          <input type="range" min={0} max={80} value={radii[0]} onChange={(e) => setRadii([Number(e.target.value), Number(e.target.value), Number(e.target.value), Number(e.target.value)])} className="w-full" />
        </label>
      </div>
    </div>
  );
}
