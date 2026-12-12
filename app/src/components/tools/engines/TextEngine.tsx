'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import katex from 'katex';
import { sanitizeHtml } from '@/lib/sanitize';
import { Copy, Check, Printer } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

const LOREM = [
  'Local browser tools keep your documents private while delivering instant feedback without network latency.',
  'Modern web platforms provide canvas rendering, audio synthesis, cryptography, and binary parsing right inside every tab.',
  'Clean typography and predictable controls make everyday editing fast, focused, and distraction-free.',
  'Every transformation runs deterministically on your own hardware so sensitive drafts stay under your control.',
];

function toWords(s: string): string[] {
  return s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-./]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function convertCase(s: string, mode: string): string {
  const words = toWords(s);
  switch (mode) {
    case 'uppercase': return s.toUpperCase();
    case 'lowercase': return s.toLowerCase();
    case 'title-case': return s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
    case 'sentence-case': return s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
    case 'camel-case': return words.map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('');
    case 'pascal-case': return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
    case 'snake-case': return words.map((w) => w.toLowerCase()).join('_');
    case 'constant-case': return words.map((w) => w.toUpperCase()).join('_');
    case 'kebab-case':
    case 'slug-generator': return words.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean).join('-');
    case 'dot-case': return words.map((w) => w.toLowerCase()).join('.');
    case 'path-case': return words.map((w) => w.toLowerCase()).join('/');
    default: return s;
  }
}

function mapAlpha(text: string, upperStart: number, lowerStart: number): string {
  return Array.from(text)
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) return String.fromCodePoint(upperStart + (c - 65));
      if (c >= 97 && c <= 122) return String.fromCodePoint(lowerStart + (c - 97));
      return ch;
    })
    .join('');
}

const SMALL_CAPS: Record<string, string> = {
  a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ꜰ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',m:'ᴍ',
  n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'ꜱ',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ',
};
const UPSIDE: Record<string, string> = {
  a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',
  n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z',
};

function fancyTransform(text: string, style: string): string {
  switch (style) {
    case 'bold-text-generator': return mapAlpha(text, 0x1d400, 0x1d41a);
    case 'italic-text-generator': return mapAlpha(text, 0x1d434, 0x1d44e);
    case 'cursive-text-generator': return mapAlpha(text, 0x1d4d0, 0x1d4ea);
    case 'bubble-text': return mapAlpha(text, 0x24b6, 0x24d0);
    case 'strikethrough-text': return Array.from(text).map((c) => c + '\u0336').join('');
    case 'small-caps-text': return Array.from(text).map((c) => SMALL_CAPS[c.toLowerCase()] || c).join('');
    case 'upside-down-text': return Array.from(text.toLowerCase()).reverse().map((c) => UPSIDE[c] || c).join('');
    case 'fancy-to-plain-text': return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    default: return mapAlpha(text, 0x1d400, 0x1d41a);
  }
}

export function TextEngine({ tool, initialText }: ToolEngineProps) {
  const slug = tool.slug;
  const [copied, setCopied] = useState(false);
  const copy = (s: string) => {
    navigator.clipboard?.writeText(s);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const isMarkdown = slug.startsWith('markdown-') || slug === 'html-to-markdown';
  const isLatex = slug === 'latex-editor';
  const isLorem = slug === 'lorem-ipsum';
  const isFancy =
    slug.includes('fancy-') ||
    slug.includes('-text-generator') ||
    ['strikethrough-text', 'upside-down-text', 'small-caps-text', 'bubble-text'].includes(slug);
  const isSocialText = [
    'social-character-counter',
    'caption-formatter',
    'line-break-formatter',
    'hashtag-formatter',
    'thread-splitter',
  ].includes(slug);

  const [text, setText] = useState(
    initialText ||
      (isLatex
        ? `\\section*{Euler's Identity & Quadratic Formula}\n\ne^{i\\pi} + 1 = 0\n\nx = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\n\n\\int_{0}^{\\infty} e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}`
        : isMarkdown
        ? `# SentinelTools Notes\n\nWrite **Markdown** with a live preview right in your browser.\n\n## Features\n\n- Zero uploads\n- Instant [HTML export](https://example.com)\n- Works offline\n\n\`\`\`ts\nconst local = true;\n\`\`\``
        : isSocialText
        ? `Launching our new browser toolkit today!\n\nEvery single tool runs locally with zero uploads.\n\n#privacy #webdev #productivity`
        : `Hello world! Contact hello@example.com or visit https://example.com.\nSecond line with #sentineltools and @builder.\nHello world! Contact hello@example.com or visit https://example.com.\n\nCall +1-555-019-2834 for sample 42.`)
  );

  const [findStr, setFindStr] = useState('world');
  const [replaceStr, setReplaceStr] = useState('SentinelTools');
  const [loremParas, setLoremParas] = useState(3);
  const [threadMax, setThreadMax] = useState(280);
  const [caseMode, setCaseMode] = useState(slug === 'case-converter' ? 'title-case' : slug);

  // 1. LATEX EDITOR
  if (isLatex) {
    const blocks = text.split(/\n\s*\n/).filter(Boolean);
    return (
      <div className="space-y-4">
        <div className="flex justify-end no-print">
          <button type="button" onClick={() => window.print()} className="jk-btn jk-btn-primary">
            <Printer className="size-4" /> Print / Save as PDF
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="card p-4 space-y-2 no-print">
            <div className="text-[12.5px] font-extrabold">LaTeX Source</div>
            <textarea rows={14} value={text} onChange={(e) => setText(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[13px]" />
          </div>
          <div className="card p-6 space-y-4 bg-white text-[#111]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6e6a62] no-print">Rendered Document</div>
            {blocks.map((b, i) => {
              const sec = b.match(/^\\section\*?\{([^}]+)\}/);
              if (sec) return <h2 key={i} className="text-[22px] font-extrabold border-b pb-1">{sec[1]}</h2>;
              try {
                const html = katex.renderToString(b, { displayMode: true, throwOnError: false });
                return <div key={i} dangerouslySetInnerHTML={{ __html: html }} />;
              } catch {
                return <p key={i} className="font-serif text-[15px]">{b}</p>;
              }
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. MARKDOWN TOOLS
  if (isMarkdown) {
    const rawHtml = useMemo(() => String(marked.parse(text)), [text]);
    // Assainissement après montage (DOMPurify a besoin du DOM) : aucune balise/attribut actif ne parvient à l'aperçu.
    const [renderedHtml, setRenderedHtml] = useState('');
    useEffect(() => { setRenderedHtml(sanitizeHtml(rawHtml)); }, [rawHtml]);
    const toc = useMemo(
      () =>
        text
          .split('\n')
          .filter((l) => /^#{1,6}\s/.test(l))
          .map((l) => {
            const lvl = l.match(/^#+/)![0].length;
            const title = l.replace(/^#+\s*/, '').trim();
            const anchor = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return `${'  '.repeat(lvl - 1)}- [${title}](#${anchor})`;
          })
          .join('\n'),
      [text]
    );
    const links = useMemo(
      () => [...text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => `${m[1]}: ${m[2]}`).join('\n'),
      [text]
    );
    const outStr =
      slug === 'markdown-to-html'
        ? rawHtml
        : slug === 'markdown-toc'
        ? toc
        : slug === 'markdown-link-extractor'
        ? links || 'No Markdown links found.'
        : slug === 'html-to-markdown'
        ? text
            .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n')
            .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n')
            .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
            .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
            .replace(/<[^>]+>/g, '')
        : rawHtml;

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold">Source</div>
          <textarea rows={15} value={text} onChange={(e) => setText(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[13px]" />
        </div>
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">
              {slug === 'markdown-editor' || slug === 'markdown-preview' ? 'Live Preview' : 'Output'}
            </span>
            <button type="button" onClick={() => copy(outStr)} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>
          {slug === 'markdown-editor' || slug === 'markdown-preview' ? (
            <div
              className="prose prose-sm max-w-none space-y-2 text-[14.5px] leading-relaxed [&_h1]:text-[24px] [&_h1]:font-extrabold [&_h2]:text-[19px] [&_h2]:font-bold [&_pre]:rounded [&_pre]:bg-[var(--paper-2)] [&_pre]:p-3 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          ) : (
            <textarea readOnly rows={14} value={outStr} className="jk-textarea w-full p-3 font-mono text-[12.5px]" />
          )}
        </div>
      </div>
    );
  }

  // 3. LOREM IPSUM
  if (isLorem) {
    const out = Array.from({ length: loremParas }, (_, i) => LOREM[i % LOREM.length]).join('\n\n');
    return (
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-[13px] font-bold flex items-center gap-2">
            Paragraphs
            <input type="number" min={1} max={25} value={loremParas} onChange={(e) => setLoremParas(Number(e.target.value) || 3)} className="jk-input w-20 px-2.5 py-1" />
          </label>
          <button type="button" onClick={() => copy(out)} className="jk-btn jk-btn-primary">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy Text
          </button>
        </div>
        <textarea readOnly rows={10} value={out} className="jk-textarea w-full p-3.5 text-[14px] leading-relaxed" />
      </div>
    );
  }

  // 4. FANCY UNICODE TEXT
  if (isFancy) {
    const styles = [
      ['Bold', 'bold-text-generator'],
      ['Italic', 'italic-text-generator'],
      ['Cursive', 'cursive-text-generator'],
      ['Small Caps', 'small-caps-text'],
      ['Bubble', 'bubble-text'],
      ['Strikethrough', 'strikethrough-text'],
      ['Upside Down', 'upside-down-text'],
      ['Plain ASCII', 'fancy-to-plain-text'],
    ];
    return (
      <div className="space-y-4">
        <div className="card p-5">
          <input value={text} onChange={(e) => setText(e.target.value)} className="jk-input w-full px-3.5 py-2.5 text-[16px] font-semibold" />
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {styles.map(([lbl, st]) => {
            const val = fancyTransform(text, st);
            return (
              <div key={st} className={`card flex items-center justify-between gap-3 p-4 ${st === slug ? 'ring-2 ring-[var(--ink)]' : ''}`}>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--ink-3)]">{lbl}</div>
                  <div className="mt-1 truncate text-[16px]">{val}</div>
                </div>
                <button type="button" onClick={() => copy(val)} className="jk-btn shrink-0 text-[12px]">Copy</button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. SOCIAL TEXT TOOLS
  if (isSocialText) {
    const len = text.length;
    const limits = [
      ['X / Twitter', 280],
      ['Instagram Caption', 2200],
      ['LinkedIn Post', 3000],
      ['TikTok Caption', 4000],
      ['YouTube Title', 100],
      ['SEO Meta Description', 160],
      ['SMS Segment', 160],
    ] as const;

    const threads = useMemo(() => {
      const words = text.split(/\s+/);
      const chunks: string[] = [];
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > threadMax - 8) {
          if (cur) chunks.push(cur);
          cur = w;
        } else cur = (cur + ' ' + w).trim();
      }
      if (cur) chunks.push(cur);
      return chunks.map((c, i) => `${i + 1}/${chunks.length} ${c}`);
    }, [text, threadMax]);

    const formattedCaption =
      slug === 'hashtag-formatter'
        ? text
            .split(/[\s,]+/)
            .filter(Boolean)
            .map((w) => (w.startsWith('#') ? w : '#' + w.replace(/[^a-zA-Z0-9_]/g, '')))
            .join(' ')
        : text.replace(/\n\n/g, '\n\u2063\n');

    return (
      <div className="space-y-4">
        <div className="card p-5 space-y-3">
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} className="jk-textarea w-full p-3 text-[14px]" />
          {slug === 'thread-splitter' && (
            <label className="flex items-center gap-2 text-[12.5px] font-bold">
              Max chars per post
              <input type="number" value={threadMax} onChange={(e) => setThreadMax(Number(e.target.value) || 280)} className="jk-input w-24 px-2 py-1" />
            </label>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {limits.map(([name, max]) => {
              const pct = Math.min(100, (len / max) * 100);
              const over = len > max;
              return (
                <div key={name} className="rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3">
                  <div className="flex justify-between text-[12px] font-bold">
                    <span>{name}</span>
                    <span className={over ? 'text-[var(--danger)]' : 'text-[var(--ink-3)]'}>
                      {len}/{max}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div className={`h-full ${over ? 'bg-[var(--danger)]' : 'bg-[var(--ink)]'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-extrabold">
              {slug === 'thread-splitter' ? `Thread (${threads.length} posts)` : 'Formatted Output'}
            </span>
            <button
              type="button"
              onClick={() => copy(slug === 'thread-splitter' ? threads.join('\n\n') : formattedCaption)}
              className="jk-btn text-[12px]"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-3 text-[13px]">
            {slug === 'thread-splitter' ? threads.join('\n\n') : formattedCaption}
          </pre>
        </div>
      </div>
    );
  }

  // 6. ALL OTHER TEXT ANALYZERS, EXTRACTORS, LINE & CASE TRANSFORMERS
  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const lines = text.split('\n');
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim());
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim());
  const readMins = Math.max(1, Math.ceil(words.length / 225));

  const output = useMemo(() => {
    const lns = text.split('\n');
    if (
      [
        'case-converter', 'camel-case', 'pascal-case', 'snake-case', 'kebab-case',
        'constant-case', 'dot-case', 'path-case', 'lowercase', 'uppercase',
        'title-case', 'sentence-case', 'slug-generator',
      ].includes(slug)
    ) {
      return convertCase(text, slug === 'case-converter' ? caseMode : slug);
    }
    switch (slug) {
      case 'remove-duplicate-lines': return [...new Set(lns)].join('\n');
      case 'sort-lines': return [...lns].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join('\n');
      case 'reverse-lines': return [...lns].reverse().join('\n');
      case 'shuffle-lines': return [...lns].sort(() => Math.random() - 0.5).join('\n');
      case 'remove-empty-lines': return lns.filter((l) => l.trim() !== '').join('\n');
      case 'trim-whitespace': return lns.map((l) => l.trim()).join('\n');
      case 'remove-extra-spaces': return text.replace(/[ \t]+/g, ' ').trim();
      case 'strip-html-tags': return text.replace(/<[^>]+>/g, '');
      case 'smart-quotes': return text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
      case 'find-replace': return findStr ? text.split(findStr).join(replaceStr) : text;
      case 'line-numbers': return lns.map((l, i) => `${String(i + 1).padStart(3, ' ')}  ${l}`).join('\n');
      case 'whitespace-visualizer': return text.replace(/ /g, '·').replace(/\t/g, '→   ').replace(/\n/g, '↵\n');
      case 'extract-urls': return (text.match(/https?:\/\/[^\s"'<>]+/g) || []).join('\n') || 'No URLs found.';
      case 'extract-emails': return (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).join('\n') || 'No emails found.';
      case 'extract-hashtags': return (text.match(/#[a-zA-Z0-9_]+/g) || []).join('\n') || 'No hashtags found.';
      case 'extract-mentions': return (text.match(/@[a-zA-Z0-9_]+/g) || []).join('\n') || 'No mentions found.';
      case 'extract-numbers': return (text.match(/-?\d+(?:\.\d+)?/g) || []).join('\n') || 'No numbers found.';
      case 'extract-phone-numbers': return (text.match(/(?:\+?\d[\d\s\-().]{7,}\d)/g) || []).join('\n') || 'No phone numbers found.';
      case 'duplicate-word-finder':
      case 'repeated-phrase-finder': {
        const counts = new Map<string, number>();
        words.forEach((w) => {
          const k = w.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (k) counts.set(k, (counts.get(k) || 0) + 1);
        });
        return [...counts.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).map(([w, c]) => `${w}: ${c}×`).join('\n') || 'No repeated words found.';
      }
      case 'text-cleaner':
        return [...new Set(lns.map((l) => l.trim().replace(/\s+/g, ' ')).filter(Boolean))].join('\n');
      default:
        return text;
    }
  }, [slug, text, caseMode, findStr, replaceStr, words]);

  return (
    <div className="space-y-4">
      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Words', words.length.toLocaleString('en-US')],
          ['Characters', text.length.toLocaleString('en-US')],
          ['No Spaces', text.replace(/\s/g, '').length.toLocaleString('en-US')],
          ['Lines', lines.length.toLocaleString('en-US')],
          ['Sentences', sentences.length.toLocaleString('en-US')],
          ['Reading Time', `~${readMins} min`],
        ].map(([k, v]) => (
          <div key={k} className="card p-3">
            <div className="text-[11px] font-bold text-[var(--ink-3)]">{k}</div>
            <div className="mt-0.5 font-mono text-[20px] font-black">{v}</div>
          </div>
        ))}
      </div>

      {slug === 'case-converter' && (
        <div className="flex flex-wrap gap-1.5">
          {['uppercase', 'lowercase', 'title-case', 'sentence-case', 'camel-case', 'pascal-case', 'snake-case', 'kebab-case', 'constant-case'].map((m) => (
            <button key={m} type="button" onClick={() => setCaseMode(m)} className={`jk-btn text-[12px] ${caseMode === m ? 'jk-btn-primary' : ''}`}>
              {m}
            </button>
          ))}
        </div>
      )}

      {slug === 'find-replace' && (
        <div className="card p-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input value={findStr} onChange={(e) => setFindStr(e.target.value)} placeholder="Find..." className="jk-input px-3 py-2" />
          <input value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} placeholder="Replace with..." className="jk-input px-3 py-2" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4 space-y-2">
          <div className="text-[12.5px] font-extrabold">Input ({paragraphs.length} paragraphs)</div>
          <textarea rows={11} value={text} onChange={(e) => setText(e.target.value)} className="jk-textarea w-full p-3 font-mono text-[13px]" />
        </div>
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-extrabold">Result</span>
            <button type="button" onClick={() => copy(output)} className="jk-btn text-[12px]">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy
            </button>
          </div>
          <textarea readOnly rows={11} value={output} className="jk-textarea w-full p-3 font-mono text-[13px]" />
        </div>
      </div>
    </div>
  );
}
