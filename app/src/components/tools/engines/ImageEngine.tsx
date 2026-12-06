'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  Upload,
  Download,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Copy,
  Check,
  Camera,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import { formatBytes } from '@/lib/storage';

const SOCIAL_PRESETS: Record<string, { w: number; h: number; label: string }> = {
  'instagram-post-image': { w: 1080, h: 1080, label: 'Instagram Post (1080×1080)' },
  'instagram-story-image': { w: 1080, h: 1920, label: 'Instagram Story (1080×1920)' },
  'x-post-image': { w: 1600, h: 900, label: 'X / Twitter Post (1600×900)' },
  'x-header-image': { w: 1500, h: 500, label: 'X / Twitter Header (1500×500)' },
  'linkedin-post-image': { w: 1200, h: 627, label: 'LinkedIn Post (1200×627)' },
  'linkedin-banner-image': { w: 1584, h: 396, label: 'LinkedIn Banner (1584×396)' },
  'youtube-thumbnail-image': { w: 1280, h: 720, label: 'YouTube Thumbnail (1280×720)' },
  'youtube-banner-image': { w: 2560, h: 1440, label: 'YouTube Banner (2560×1440)' },
  'og-image-maker': { w: 1200, h: 630, label: 'Open Graph Image (1200×630)' },
  'profile-picture-maker': { w: 800, h: 800, label: 'Profile Picture (800×800)' },
  'social-image-maker': { w: 1200, h: 630, label: 'Social Post (1200×630)' },
  'social-image-resizer': { w: 1080, h: 1080, label: 'Social Resizer' },
};

function getDefaultFormat(slug: string): 'image/png' | 'image/jpeg' | 'image/webp' {
  if (slug.includes('to-jpg') || slug.includes('to-jpeg')) return 'image/jpeg';
  if (slug.includes('to-webp') || slug === 'image-optimizer') return 'image/webp';
  if (slug.includes('to-png')) return 'image/png';
  if (slug === 'image-compress') return 'image/jpeg';
  return 'image/png';
}

function getDefaultEffect(slug: string): string {
  const map: Record<string, string> = {
    'grayscale-image': 'grayscale',
    'sepia-filter': 'sepia',
    'invert-image': 'invert',
    'duotone-generator': 'duotone',
    'posterize-image': 'posterize',
    'threshold-image': 'threshold',
    'emboss-image': 'emboss',
    'edge-detection': 'edge',
    'photo-to-sketch': 'sketch',
    'halftone-generator': 'halftone',
    'pixel-art-maker': 'pixelate',
    'image-pixelate': 'pixelate',
    'colorize-image': 'colorize',
    'vignette-effect': 'vignette',
    'film-grain': 'grain',
    'blur-image': 'blur',
    'image-redact': 'pixelate',
    'sharpen-image': 'sharpen',
    'gamma-correction': 'gamma',
    'hue-shift': 'hue',
    'solarize-image': 'solarize',
    'image-color-blindness': 'protanopia',
    'remove-background': 'chroma',
    'remove-white-background': 'remove-white',
    'signature-extractor': 'remove-white',
    'green-screen-remover': 'chroma-green',
  };
  return map[slug] || 'none';
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Create a small valid ICO wrapping a PNG
async function canvasToIcoBlob(canvas: HTMLCanvasElement, size = 64): Promise<Blob> {
  const tmp = document.createElement('canvas');
  tmp.width = size;
  tmp.height = size;
  tmp.getContext('2d')!.drawImage(canvas, 0, 0, size, size);
  const pngBlob = await new Promise<Blob>((res) => tmp.toBlob((b) => res(b!), 'image/png'));
  const pngBuf = new Uint8Array(await pngBlob.arrayBuffer());
  const ico = new Uint8Array(22 + pngBuf.length);
  const view = new DataView(ico.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true); // ICO type
  view.setUint16(4, 1, true); // 1 image
  ico[6] = size >= 256 ? 0 : size;
  ico[7] = size >= 256 ? 0 : size;
  ico[8] = 0;
  ico[9] = 0;
  view.setUint16(10, 1, true);
  view.setUint16(12, 32, true);
  view.setUint32(14, pngBuf.length, true);
  view.setUint32(18, 22, true);
  ico.set(pngBuf, 22);
  return new Blob([ico], { type: 'image/x-icon' });
}

export function ImageEngine({ tool, initialFile }: ToolEngineProps) {
  const slug = tool.slug;
  const isGeneratorOnly = [
    'placeholder-image',
    'text-favicon',
    'background-generator',
    'mesh-gradient-generator',
    'pattern-generator',
    'noise-texture-generator',
    'code-to-image',
  ].includes(slug);
  const isWebcam = slug === 'webcam-photo';
  const isBatch =
    slug.startsWith('batch-') ||
    slug === 'image-combine' ||
    slug === 'contact-sheet' ||
    slug === 'sprite-sheet-generator' ||
    slug.startsWith('screenshot-stitch') ||
    slug === 'gif-maker' ||
    slug === 'gif-maker-media';
  const isCompare = slug === 'image-compare';
  const isAscii = slug === 'image-to-ascii';
  const isBase64 = slug === 'image-to-base64';
  const isColorExtract = slug === 'color-extractor' || slug === 'image-palette';
  const isMetadata = slug === 'image-metadata' || slug === 'image-dimensions' || slug === 'exif-viewer';
  const isMockup =
    slug === 'screenshot-studio' ||
    slug === 'browser-mockup' ||
    slug === 'macos-window-frame' ||
    slug === 'windows-window-frame' ||
    slug === 'phone-mockup' ||
    slug === 'laptop-mockup';
  const socialPreset = SOCIAL_PRESETS[slug];

  const [files, setFiles] = useState<File[]>([]);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [img2El, setImg2El] = useState<HTMLImageElement | null>(null);
  const [comparePos, setComparePos] = useState(50);

  // Transform & Filter state
  const [width, setWidth] = useState(socialPreset?.w || 1200);
  const [height, setHeight] = useState(socialPreset?.h || 630);
  const [lockAspect, setLockAspect] = useState(true);
  const [origDims, setOrigDims] = useState({ w: 0, h: 0 });
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [radius, setRadius] = useState(slug === 'rounded-corners' ? 40 : slug === 'circle-crop' ? 9999 : 0);
  const [borderPx, setBorderPx] = useState(slug === 'image-border' ? 24 : 0);
  const [borderColor, setBorderColor] = useState('#2a2723');

  // Adjustments
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(slug === 'blur-image' ? 6 : 0);
  const [hue, setHue] = useState(slug === 'hue-shift' ? 90 : 0);
  const [effect, setEffect] = useState(getDefaultEffect(slug));
  const [effectStrength, setEffectStrength] = useState(12);
  const [tintColor1, setTintColor1] = useState('#3554f5');
  const [tintColor2, setTintColor2] = useState('#f6dc84');

  // Text / Watermark / Meme / Code / Generator state
  const [topText, setTopText] = useState(
    slug === 'meme-generator'
      ? 'WHEN IT RUNS'
      : slug === 'text-favicon'
      ? 'L'
      : slug === 'code-to-image'
      ? `function greet(name: string) {\n  return \`Hello, \${name}!\`;\n}\n\nconsole.log(greet('SentinelTools'));`
      : slug === 'image-watermark'
      ? 'SENTINELTOOLS'
      : socialPreset
      ? 'Build faster in your browser'
      : ''
  );
  const [bottomText, setBottomText] = useState(slug === 'meme-generator' ? '100% LOCALLY' : '');
  const [bgStyle, setBgStyle] = useState('linear-gradient(135deg, #a9b5ef 0%, #f2c0d6 50%, #f6dc84 100%)');
  const [paddingPx, setPaddingPx] = useState(isMockup ? 48 : 0);
  const [frameType, setFrameType] = useState<'none' | 'macos' | 'windows' | 'browser' | 'phone' | 'laptop'>(
    slug === 'macos-window-frame'
      ? 'macos'
      : slug === 'windows-window-frame'
      ? 'windows'
      : slug === 'browser-mockup' || slug === 'screenshot-studio'
      ? 'browser'
      : slug === 'phone-mockup'
      ? 'phone'
      : slug === 'laptop-mockup'
      ? 'laptop'
      : 'none'
  );

  // Output settings
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>(getDefaultFormat(slug));
  const [quality, setQuality] = useState(slug === 'image-compress' || slug === 'image-optimizer' ? 75 : 92);
  const [outputBytes, setOutputBytes] = useState(0);
  const [asciiArt, setAsciiArt] = useState('');
  const [base64Out, setBase64Out] = useState('');
  const [palette, setPalette] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [splitCols, setSplitCols] = useState(2);
  const [splitRows, setSplitRows] = useState(2);
  const [batchStatus, setBatchStatus] = useState('');

  // Webcam state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadImageFile = useCallback((file: File, target: 1 | 2 = 1) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (target === 1) {
        setImgEl(img);
        setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
        if (!SOCIAL_PRESETS[slug]) {
          setWidth(img.naturalWidth);
          setHeight(img.naturalHeight);
        }
      } else {
        setImg2El(img);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [slug]);

  useEffect(() => {
    if (initialFile) {
      setFiles([initialFile]);
      loadImageFile(initialFile, 1);
    }
  }, [initialFile, loadImageFile]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    setFiles(arr);
    loadImageFile(arr[0], 1);
    if (arr[1]) loadImageFile(arr[1], 2);
  };

  // Render Canvas whenever parameters change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const outW = Math.max(16, Math.min(4096, Math.round(width || 800)));
    const outH = Math.max(16, Math.min(4096, Math.round(height || 600)));

    if (!imgEl && !isGeneratorOnly && !socialPreset) return;

    const pad = isMockup ? paddingPx : borderPx;
    const chromeH =
      frameType === 'macos' || frameType === 'windows' || frameType === 'browser' ? 34 : 0;

    canvas.width = outW + pad * 2;
    canvas.height = outH + pad * 2 + chromeH;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background fill for mockups, generators, social cards, borders, JPEG
    if (isMockup || isGeneratorOnly || socialPreset || format === 'image/jpeg' || borderPx > 0) {
      if (slug === 'mesh-gradient-generator' || isMockup || socialPreset || slug === 'background-generator') {
        const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        g.addColorStop(0, tintColor1);
        g.addColorStop(0.5, '#f2c0d6');
        g.addColorStop(1, tintColor2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (slug === 'pattern-generator') {
        ctx.fillStyle = '#fdfcf9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = tintColor1;
        const step = Math.max(12, effectStrength * 2);
        for (let y = 0; y < canvas.height; y += step) {
          for (let x = 0; x < canvas.width; x += step) {
            ctx.beginPath();
            ctx.arc(x + step / 2, y + step / 2, Math.max(2, step / 6), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (slug === 'noise-texture-generator') {
        const id = ctx.createImageData(canvas.width, canvas.height);
        for (let i = 0; i < id.data.length; i += 4) {
          const v = Math.floor(Math.random() * 255);
          id.data[i] = v;
          id.data[i + 1] = v;
          id.data[i + 2] = v;
          id.data[i + 3] = 255;
        }
        ctx.putImageData(id, 0, 0);
      } else if (borderPx > 0) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = slug === 'text-favicon' ? tintColor1 : '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    // Generator-only content
    if (isGeneratorOnly && !imgEl) {
      if (slug === 'placeholder-image') {
        ctx.fillStyle = '#efebe3';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#c2bdb3';
        ctx.lineWidth = 4;
        ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
        ctx.fillStyle = '#4d4943';
        ctx.font = `800 ${Math.max(18, Math.round(Math.min(outW, outH) / 10))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(topText || `${outW} × ${outH}`, canvas.width / 2, canvas.height / 2);
      } else if (slug === 'text-favicon') {
        ctx.fillStyle = tintColor1;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.round(outH * 0.58)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((topText || 'L').slice(0, 2), canvas.width / 2, canvas.height / 2 + outH * 0.03);
      } else if (slug === 'code-to-image') {
        const cardX = 48;
        const cardY = 48;
        const cardW = canvas.width - 96;
        const cardH = canvas.height - 96;
        ctx.fillStyle = '#181715';
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 16);
        ctx.fill();
        // Window dots
        ['#f3b1a8', '#f6dc84', '#aee3c6'].forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(cardX + 26 + i * 20, cardY + 24, 6, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#f5f2ea';
        ctx.font = '600 22px ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        topText.split('\n').forEach((line, idx) => {
          ctx.fillText(line, cardX + 28, cardY + 58 + idx * 32);
        });
      }
    }

    // Window frame chrome for mockups
    if (isMockup && chromeH > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      ctx.fillStyle = '#fdfcf9';
      ctx.beginPath();
      ctx.roundRect(pad, pad, outW, outH + chromeH, 12);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = frameType === 'windows' ? '#efebe3' : '#f2efe8';
      ctx.beginPath();
      ctx.roundRect(pad, pad, outW, chromeH + 10, [12, 12, 0, 0]);
      ctx.fill();

      if (frameType === 'macos' || frameType === 'browser') {
        ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(pad + 18 + i * 18, pad + chromeH / 2, 5.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      if (frameType === 'browser') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(pad + 80, pad + 7, Math.min(360, outW - 110), 20, 6);
        ctx.fill();
        ctx.fillStyle = '#6e6a62';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('https://sentinelstudio.local', pad + 92, pad + 21);
      }
    }

    // Draw image with clipping, transforms, and CSS filters
    if (imgEl) {
      ctx.save();
      const destX = pad;
      const destY = pad + chromeH;

      if (radius > 0) {
        ctx.beginPath();
        if (radius >= 9999) {
          const r = Math.min(outW, outH) / 2;
          ctx.arc(destX + outW / 2, destY + outH / 2, r, 0, Math.PI * 2);
        } else {
          ctx.roundRect(destX, destY, outW, outH, radius);
        }
        ctx.clip();
      }

      const filters: string[] = [];
      if (brightness !== 100) filters.push(`brightness(${brightness}%)`);
      if (contrast !== 100) filters.push(`contrast(${contrast}%)`);
      if (saturation !== 100) filters.push(`saturate(${saturation}%)`);
      if (blur > 0) filters.push(`blur(${blur}px)`);
      if (hue !== 0) filters.push(`hue-rotate(${hue}deg)`);
      if (effect === 'grayscale') filters.push('grayscale(100%)');
      if (effect === 'sepia') filters.push('sepia(100%)');
      if (effect === 'invert') filters.push('invert(100%)');
      ctx.filter = filters.length ? filters.join(' ') : 'none';

      ctx.translate(destX + outW / 2, destY + outH / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      if (socialPreset) {
        // Cover fit for social presets
        const scale = Math.max(outW / imgEl.naturalWidth, outH / imgEl.naturalHeight);
        const dw = imgEl.naturalWidth * scale;
        const dh = imgEl.naturalHeight * scale;
        ctx.drawImage(imgEl, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.drawImage(imgEl, -outW / 2, -outH / 2, outW, outH);
      }
      ctx.restore();

      // Pixel-level effects
      if (
        [
          'pixelate',
          'posterize',
          'threshold',
          'duotone',
          'solarize',
          'grain',
          'colorize',
          'remove-white',
          'chroma',
          'chroma-green',
          'edge',
          'sketch',
          'emboss',
          'halftone',
          'protanopia',
        ].includes(effect)
      ) {
        const imgData = ctx.getImageData(destX, destY, outW, outH);
        const d = imgData.data;

        if (effect === 'pixelate') {
          const blk = Math.max(4, effectStrength);
          for (let y = 0; y < outH; y += blk) {
            for (let x = 0; x < outW; x += blk) {
              const idx = (y * outW + x) * 4;
              const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
              for (let dy = 0; dy < blk && y + dy < outH; dy++) {
                for (let dx = 0; dx < blk && x + dx < outW; dx++) {
                  const p = ((y + dy) * outW + (x + dx)) * 4;
                  d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = a;
                }
              }
            }
          }
        } else if (effect === 'posterize') {
          const levels = Math.max(2, Math.min(16, Math.round(effectStrength / 2)));
          const step = 255 / (levels - 1);
          for (let i = 0; i < d.length; i += 4) {
            d[i] = Math.round(d[i] / step) * step;
            d[i + 1] = Math.round(d[i + 1] / step) * step;
            d[i + 2] = Math.round(d[i + 2] / step) * step;
          }
        } else if (effect === 'threshold') {
          const t = effectStrength * 10;
          for (let i = 0; i < d.length; i += 4) {
            const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] >= t ? 255 : 0;
            d[i] = d[i + 1] = d[i + 2] = v;
          }
        } else if (effect === 'duotone' || effect === 'colorize') {
          const c1 = [parseInt(tintColor1.slice(1, 3), 16), parseInt(tintColor1.slice(3, 5), 16), parseInt(tintColor1.slice(5, 7), 16)];
          const c2 = [parseInt(tintColor2.slice(1, 3), 16), parseInt(tintColor2.slice(3, 5), 16), parseInt(tintColor2.slice(5, 7), 16)];
          for (let i = 0; i < d.length; i += 4) {
            const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
            d[i] = c1[0] + (c2[0] - c1[0]) * lum;
            d[i + 1] = c1[1] + (c2[1] - c1[1]) * lum;
            d[i + 2] = c1[2] + (c2[2] - c1[2]) * lum;
          }
        } else if (effect === 'solarize') {
          for (let i = 0; i < d.length; i += 4) {
            if (d[i] > 128) d[i] = 255 - d[i];
            if (d[i + 1] > 128) d[i + 1] = 255 - d[i + 1];
            if (d[i + 2] > 128) d[i + 2] = 255 - d[i + 2];
          }
        } else if (effect === 'grain') {
          const amt = effectStrength * 4;
          for (let i = 0; i < d.length; i += 4) {
            const n = (Math.random() - 0.5) * amt;
            d[i] = Math.max(0, Math.min(255, d[i] + n));
            d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
            d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
          }
        } else if (effect === 'remove-white' || effect === 'chroma') {
          const thr = 255 - effectStrength * 4;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i] > thr && d[i + 1] > thr && d[i + 2] > thr) {
              d[i + 3] = 0;
            }
          }
        } else if (effect === 'chroma-green') {
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 1] > 110 && d[i + 1] > d[i] * 1.25 && d[i + 1] > d[i + 2] * 1.25) {
              d[i + 3] = 0;
            }
          }
        } else if (effect === 'edge' || effect === 'sketch' || effect === 'emboss') {
          const copy = new Uint8ClampedArray(d);
          for (let y = 1; y < outH - 1; y++) {
            for (let x = 1; x < outW - 1; x++) {
              const i = (y * outW + x) * 4;
              const l = ((y * outW + (x - 1)) * 4);
              const r = ((y * outW + (x + 1)) * 4);
              const u = (((y - 1) * outW + x) * 4);
              const dn = (((y + 1) * outW + x) * 4);
              const gx = copy[r] - copy[l];
              const gy = copy[dn] - copy[u];
              let mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 2.2);
              if (effect === 'sketch') mag = 255 - mag;
              if (effect === 'emboss') mag = Math.max(0, Math.min(255, 128 + gx + gy));
              d[i] = d[i + 1] = d[i + 2] = mag;
            }
          }
        } else if (effect === 'protanopia') {
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i], g = d[i + 1], b = d[i + 2];
            d[i] = 0.567 * r + 0.433 * g;
            d[i + 1] = 0.558 * r + 0.442 * g;
            d[i + 2] = 0.242 * g + 0.758 * b;
          }
        }
        ctx.putImageData(imgData, destX, destY);

        if (effect === 'halftone') {
          const step = Math.max(6, Math.round(effectStrength / 1.5));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(destX, destY, outW, outH);
          ctx.fillStyle = '#181715';
          for (let y = 0; y < outH; y += step) {
            for (let x = 0; x < outW; x += step) {
              const p = (y * outW + x) * 4;
              const lum = (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]) / 255;
              const rad = ((1 - lum) * step) / 2;
              if (rad > 0.5) {
                ctx.beginPath();
                ctx.arc(destX + x + step / 2, destY + y + step / 2, rad, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }

      if (effect === 'vignette') {
        const rad = ctx.createRadialGradient(
          destX + outW / 2,
          destY + outH / 2,
          Math.min(outW, outH) * 0.25,
          destX + outW / 2,
          destY + outH / 2,
          Math.max(outW, outH) * 0.7
        );
        rad.addColorStop(0, 'rgba(0,0,0,0)');
        rad.addColorStop(1, 'rgba(0,0,0,0.68)');
        ctx.fillStyle = rad;
        ctx.fillRect(destX, destY, outW, outH);
      }

      // Extract dominant colors if needed
      if (isColorExtract) {
        const sample = ctx.getImageData(destX, destY, outW, outH).data;
        const buckets = new Map<string, number>();
        const step = Math.max(4, Math.floor(sample.length / (4 * 4000))) * 4;
        for (let i = 0; i < sample.length; i += step) {
          if (sample[i + 3] < 128) continue;
          const r = Math.round(sample[i] / 24) * 24;
          const g = Math.round(sample[i + 1] / 24) * 24;
          const b = Math.round(sample[i + 2] / 24) * 24;
          const hex = `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
          buckets.set(hex, (buckets.get(hex) || 0) + 1);
        }
        setPalette(
          [...buckets.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([hex]) => hex)
        );
      }

      // ASCII art generation
      if (isAscii) {
        const cols = 88;
        const rows = Math.max(16, Math.round((outH / outW) * cols * 0.48));
        const tmp = document.createElement('canvas');
        tmp.width = cols;
        tmp.height = rows;
        const tctx = tmp.getContext('2d')!;
        tctx.drawImage(canvas, 0, 0, cols, rows);
        const px = tctx.getImageData(0, 0, cols, rows).data;
        const chars = '@%#*+=-:. ';
        let out = '';
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const p = (y * cols + x) * 4;
            const lum = (0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]) / 255;
            out += chars[Math.min(chars.length - 1, Math.floor(lum * chars.length))];
          }
          out += '\n';
        }
        setAsciiArt(out);
      }
    }

    // Text / Meme / Watermark / Social Headline Overlay
    if (
      (topText || bottomText) &&
      (slug === 'meme-generator' ||
        slug === 'add-caption' ||
        slug === 'add-text-to-image' ||
        slug === 'image-watermark' ||
        !!socialPreset)
    ) {
      ctx.save();
      if (slug === 'image-watermark') {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.max(24, Math.round(canvas.width / 16))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 8);
        ctx.fillText(topText, 0, 0);
      } else {
        const fs = Math.max(24, Math.round(canvas.width / 15));
        ctx.font = `900 ${fs}px Impact, Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = Math.max(3, fs / 12);
        ctx.strokeStyle = '#111111';
        ctx.fillStyle = '#ffffff';
        if (topText) {
          ctx.textBaseline = 'top';
          ctx.strokeText(topText, canvas.width / 2, 24);
          ctx.fillText(topText, canvas.width / 2, 24);
        }
        if (bottomText) {
          ctx.textBaseline = 'bottom';
          ctx.strokeText(bottomText, canvas.width / 2, canvas.height - 24);
          ctx.fillText(bottomText, canvas.width / 2, canvas.height - 24);
        }
      }
      ctx.restore();
    }

    // Measure live output size
    canvas.toBlob(
      (b) => {
        if (b) setOutputBytes(b.size);
      },
      format,
      quality / 100
    );
    if (isBase64) {
      setBase64Out(canvas.toDataURL(format, quality / 100));
    }
  }, [
    imgEl,
    width,
    height,
    rotate,
    flipH,
    flipV,
    radius,
    borderPx,
    borderColor,
    brightness,
    contrast,
    saturation,
    blur,
    hue,
    effect,
    effectStrength,
    tintColor1,
    tintColor2,
    topText,
    bottomText,
    paddingPx,
    frameType,
    format,
    quality,
    slug,
    isGeneratorOnly,
    isMockup,
    isColorExtract,
    isAscii,
    isBase64,
    socialPreset,
  ]);

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (slug === 'image-to-ico' || slug === 'favicon-generator' || slug === 'text-favicon') {
      const ico = await canvasToIcoBlob(canvas, 64);
      downloadBlob(ico, 'favicon.ico');
      return;
    }
    if (slug === 'app-icon-generator') {
      const zip = new JSZip();
      for (const sz of [16, 32, 48, 128, 180, 192, 512]) {
        const tmp = document.createElement('canvas');
        tmp.width = sz;
        tmp.height = sz;
        tmp.getContext('2d')!.drawImage(canvas, 0, 0, sz, sz);
        const blob = await new Promise<Blob>((res) => tmp.toBlob((b) => res(b!), 'image/png'));
        zip.file(`icon-${sz}x${sz}.png`, blob);
      }
      const out = await zip.generateAsync({ type: 'blob' });
      downloadBlob(out, 'app-icons.zip');
      return;
    }
    if (slug === 'image-split') {
      const zip = new JSZip();
      const tw = Math.floor(canvas.width / splitCols);
      const th = Math.floor(canvas.height / splitRows);
      for (let r = 0; r < splitRows; r++) {
        for (let c = 0; c < splitCols; c++) {
          const tile = document.createElement('canvas');
          tile.width = tw;
          tile.height = th;
          tile.getContext('2d')!.drawImage(canvas, c * tw, r * th, tw, th, 0, 0, tw, th);
          const blob = await new Promise<Blob>((res) => tile.toBlob((b) => res(b!), 'image/png'));
          zip.file(`tile-r${r + 1}-c${c + 1}.png`, blob);
        }
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'split-tiles.zip');
      return;
    }

    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    canvas.toBlob(
      (b) => {
        if (b) downloadBlob(b, `${slug}-output.${ext}`);
      },
      format,
      quality / 100
    );
  };

  const handleBatchExport = async () => {
    if (files.length === 0) return;
    setBatchStatus(`Processing ${files.length} images...`);
    if (
      slug === 'image-combine' ||
      slug.startsWith('screenshot-stitch') ||
      slug === 'contact-sheet' ||
      slug === 'sprite-sheet-generator'
    ) {
      const imgs = await Promise.all(
        files.map(
          (f) =>
            new Promise<HTMLImageElement>((resolve) => {
              const u = URL.createObjectURL(f);
              const im = new Image();
              im.onload = () => {
                URL.revokeObjectURL(u);
                resolve(im);
              };
              im.src = u;
            })
        )
      );
      const horizontal = slug === 'screenshot-stitch-horizontal' || slug === 'sprite-sheet-generator';
      const c = document.createElement('canvas');
      if (slug === 'contact-sheet') {
        const cols = Math.min(4, imgs.length);
        const rows = Math.ceil(imgs.length / cols);
        const cell = 320;
        c.width = cols * cell;
        c.height = rows * cell;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        imgs.forEach((im, i) => {
          const x = (i % cols) * cell;
          const y = Math.floor(i / cols) * cell;
          ctx.drawImage(im, x + 8, y + 8, cell - 16, cell - 16);
        });
      } else if (horizontal) {
        c.width = imgs.reduce((s, im) => s + im.naturalWidth, 0);
        c.height = Math.max(...imgs.map((im) => im.naturalHeight));
        const ctx = c.getContext('2d')!;
        let x = 0;
        imgs.forEach((im) => {
          ctx.drawImage(im, x, 0);
          x += im.naturalWidth;
        });
      } else {
        c.width = Math.max(...imgs.map((im) => im.naturalWidth));
        c.height = imgs.reduce((s, im) => s + im.naturalHeight, 0);
        const ctx = c.getContext('2d')!;
        let y = 0;
        imgs.forEach((im) => {
          ctx.drawImage(im, 0, y);
          y += im.naturalHeight;
        });
      }
      c.toBlob((b) => {
        if (b) downloadBlob(b, `${slug}.png`);
        setBatchStatus(`Combined ${imgs.length} images!`);
      }, 'image/png');
      return;
    }

    const zip = new JSZip();
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    for (const f of files) {
      const u = URL.createObjectURL(f);
      const im = await new Promise<HTMLImageElement>((res) => {
        const i = new Image();
        i.onload = () => res(i);
        i.src = u;
      });
      URL.revokeObjectURL(u);
      const c = document.createElement('canvas');
      const targetW = slug === 'batch-resize' ? width : im.naturalWidth;
      const targetH = slug === 'batch-resize' ? Math.round((im.naturalHeight / im.naturalWidth) * width) : im.naturalHeight;
      c.width = targetW;
      c.height = targetH;
      const ctx = c.getContext('2d')!;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.drawImage(im, -targetW / 2, -targetH / 2, targetW, targetH);
      const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), format, quality / 100));
      const base = f.name.replace(/\.[^.]+$/, '');
      zip.file(`${base}.${ext}`, blob);
    }
    const zBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zBlob, `${slug}-batch.zip`);
    setBatchStatus(`Exported ${files.length} images as ZIP!`);
  };

  const startWebcam = async () => {
    setCamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCamActive(true);
      }
    } catch {
      setCamError('Camera permission denied or no webcam available.');
    }
  };

  const snapWebcam = () => {
    const v = videoRef.current;
    if (!v) return;
    const tmp = document.createElement('canvas');
    tmp.width = v.videoWidth || 640;
    tmp.height = v.videoHeight || 480;
    tmp.getContext('2d')!.drawImage(v, 0, 0);
    tmp.toBlob((b) => {
      if (b) loadImageFile(new File([b], 'webcam-photo.png', { type: 'image/png' }));
    });
  };

  return (
    <div className="space-y-5">
      {/* Webcam bar */}
      {isWebcam && (
        <div className="card p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={startWebcam} className="jk-btn jk-btn-primary">
              <Camera className="size-4" /> Start Camera
            </button>
            {camActive && (
              <button type="button" onClick={snapWebcam} className="jk-btn jk-btn-accent">
                Capture Snapshot
              </button>
            )}
            {camError && <span className="text-[13px] font-bold text-[var(--danger)]">{camError}</span>}
          </div>
          <video ref={videoRef} className={`w-full max-w-md rounded-[8px] border border-[var(--edge)] ${camActive ? '' : 'hidden'}`} muted playsInline />
        </div>
      )}

      {/* Upload Dropzone */}
      {!isGeneratorOnly && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          className="card-flat stripes flex flex-col items-center justify-center gap-3 p-6 text-center"
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.svg"
            multiple={isBatch || isCompare}
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="jk-btn jk-btn-primary"
          >
            <Upload className="size-4" />
            {imgEl ? 'Choose another image' : isBatch ? 'Choose images (multiple)' : isCompare ? 'Choose 2 images to compare' : 'Choose image'}
          </button>
          <p className="text-[12.5px] text-[var(--ink-3)]">
            {files.length > 0
              ? `${files.length} file(s) loaded · ${files[0].name} (${formatBytes(files[0].size)})`
              : 'PNG, JPEG, WebP, AVIF, GIF, BMP or SVG — processed 100% locally'}
          </p>
        </div>
      )}

      {/* Main Editor Grid */}
      {(imgEl || isGeneratorOnly || socialPreset) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Preview Canvas */}
          <div className="card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-bold text-[var(--ink-3)]">
              <span>
                {origDims.w > 0 ? `Original: ${origDims.w}×${origDims.h}` : 'Generated Canvas'} &middot; Output: {width}×{height}
              </span>
              {outputBytes > 0 && (
                <span className="rounded bg-[var(--paper-2)] px-2 py-0.5 font-mono text-[var(--ink)]">
                  {formatBytes(outputBytes)}
                  {files[0]?.size ? ` (${Math.round((1 - outputBytes / files[0].size) * 100)}% diff)` : ''}
                </span>
              )}
            </div>

            {isCompare && imgEl && img2El ? (
              <div className="relative overflow-hidden rounded-[8px] border border-[var(--edge)] checker">
                <img src={imgEl.src} alt="Before" className="block w-full" />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                >
                  <img src={img2El.src} alt="After" className="block w-full" />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comparePos}
                  onChange={(e) => setComparePos(Number(e.target.value))}
                  className="mt-3 w-full"
                />
              </div>
            ) : (
              <div className="checker flex max-h-[540px] items-center justify-center overflow-auto rounded-[8px] border border-[var(--edge)] p-3">
                <canvas
                  ref={canvasRef}
                  className="max-h-[480px] max-w-full object-contain shadow-[var(--sh-sm)]"
                />
              </div>
            )}

            {/* Metadata panel */}
            {isMetadata && files[0] && (
              <div className="grid grid-cols-2 gap-2 rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-3 text-[12.5px] sm:grid-cols-4">
                <div><div className="text-[var(--ink-3)]">Filename</div><div className="truncate font-bold">{files[0].name}</div></div>
                <div><div className="text-[var(--ink-3)]">Type</div><div className="font-bold">{files[0].type || 'image'}</div></div>
                <div><div className="text-[var(--ink-3)]">Dimensions</div><div className="font-bold">{origDims.w} × {origDims.h} px</div></div>
                <div><div className="text-[var(--ink-3)]">File size</div><div className="font-bold">{formatBytes(files[0].size)}</div></div>
                <div><div className="text-[var(--ink-3)]">Aspect Ratio</div><div className="font-bold">{origDims.h ? (origDims.w / origDims.h).toFixed(2) : '—'}</div></div>
                <div><div className="text-[var(--ink-3)]">Megapixels</div><div className="font-bold">{((origDims.w * origDims.h) / 1e6).toFixed(2)} MP</div></div>
                <div><div className="text-[var(--ink-3)]">Last Modified</div><div className="font-bold">{new Date(files[0].lastModified).toLocaleDateString('en-US')}</div></div>
                <div><div className="text-[var(--ink-3)]">Privacy</div><div className="font-bold text-[var(--success)]">Local only</div></div>
              </div>
            )}

            {/* Extracted Palette */}
            {isColorExtract && palette.length > 0 && (
              <div className="space-y-2">
                <div className="text-[12.5px] font-bold">Dominant Colors (click to copy)</div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(hex);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1200);
                      }}
                      className="flex flex-col items-center gap-1 rounded-[6px] border border-[var(--edge)] p-1.5 hover:bg-[var(--hover)]"
                    >
                      <span className="h-8 w-full rounded-[4px] border border-[var(--edge)]" style={{ backgroundColor: hex }} />
                      <span className="font-mono text-[10px] font-bold">{hex}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ASCII Art output */}
            {isAscii && asciiArt && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-bold">ASCII Art Output</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(asciiArt);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1200);
                    }}
                    className="jk-btn text-[12px]"
                  >
                    {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy ASCII
                  </button>
                </div>
                <pre className="max-h-72 overflow-auto rounded-[6px] border border-[var(--edge)] bg-[#181715] p-3 font-mono text-[8px] leading-[8px] text-[#f5f2ea]">
                  {asciiArt}
                </pre>
              </div>
            )}

            {/* Base64 output */}
            {isBase64 && base64Out && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-bold">Data URL ({base64Out.length.toLocaleString('en-US')} chars)</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(base64Out);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1200);
                    }}
                    className="jk-btn text-[12px]"
                  >
                    {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy Base64
                  </button>
                </div>
                <textarea readOnly rows={4} value={base64Out} className="jk-textarea w-full p-2.5 font-mono text-[11px]" />
              </div>
            )}
          </div>

          {/* Controls Sidebar */}
          <div className="card p-5 space-y-4 h-fit">
            <h2 className="text-[15px] font-extrabold border-b border-[var(--edge)] pb-2.5">
              Controls
            </h2>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1 text-[12px] font-bold">
                <span>Width (px)</span>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => {
                    const w = Math.max(16, Number(e.target.value) || 16);
                    setWidth(w);
                    if (lockAspect && origDims.w > 0) {
                      setHeight(Math.max(16, Math.round((origDims.h / origDims.w) * w)));
                    }
                  }}
                  className="jk-input w-full px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1 text-[12px] font-bold">
                <span>Height (px)</span>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => {
                    const h = Math.max(16, Number(e.target.value) || 16);
                    setHeight(h);
                    if (lockAspect && origDims.h > 0) {
                      setWidth(Math.max(16, Math.round((origDims.w / origDims.h) * h)));
                    }
                  }}
                  className="jk-input w-full px-2.5 py-1.5"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-[12px] font-semibold text-[var(--ink-2)]">
              <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
              Lock aspect ratio
            </label>

            {/* Quick Transform Buttons */}
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setRotate((r) => (r + 90) % 360)} className="jk-btn text-[12px] px-2.5 py-1.5">
                <RotateCw className="size-3.5" /> 90&deg;
              </button>
              <button type="button" onClick={() => setFlipH((v) => !v)} className="jk-btn text-[12px] px-2.5 py-1.5">
                <FlipHorizontal className="size-3.5" /> Flip H
              </button>
              <button type="button" onClick={() => setFlipV((v) => !v)} className="jk-btn text-[12px] px-2.5 py-1.5">
                <FlipVertical className="size-3.5" /> Flip V
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotate(0);
                  setFlipH(false);
                  setFlipV(false);
                  setBrightness(100);
                  setContrast(100);
                  setSaturation(100);
                  setBlur(0);
                  setHue(0);
                  setEffect('none');
                  setRadius(0);
                  setBorderPx(0);
                }}
                className="jk-btn text-[12px] px-2.5 py-1.5"
              >
                <RefreshCw className="size-3.5" /> Reset
              </button>
            </div>

            {/* Mockup Frame selector */}
            {isMockup && (
              <div className="space-y-2 border-t border-[var(--line-soft)] pt-3">
                <label className="block text-[12px] font-bold">
                  Frame Style
                  <select
                    value={frameType}
                    onChange={(e) => setFrameType(e.target.value as typeof frameType)}
                    className="jk-select mt-1 w-full px-2.5 py-1.5"
                  >
                    <option value="browser">Browser Window</option>
                    <option value="macos">macOS Window</option>
                    <option value="windows">Windows Frame</option>
                    <option value="phone">Phone Frame</option>
                    <option value="laptop">Laptop Frame</option>
                    <option value="none">No Frame</option>
                  </select>
                </label>
                <label className="block text-[12px] font-bold">
                  Padding ({paddingPx}px)
                  <input type="range" min={0} max={120} value={paddingPx} onChange={(e) => setPaddingPx(Number(e.target.value))} className="w-full" />
                </label>
              </div>
            )}

            {/* Effect selector */}
            <div className="space-y-2 border-t border-[var(--line-soft)] pt-3">
              <label className="block text-[12px] font-bold">
                Filter / Effect
                <select value={effect} onChange={(e) => setEffect(e.target.value)} className="jk-select mt-1 w-full px-2.5 py-1.5">
                  <option value="none">None</option>
                  <option value="grayscale">Grayscale</option>
                  <option value="sepia">Sepia</option>
                  <option value="invert">Invert Colors</option>
                  <option value="duotone">Duotone</option>
                  <option value="pixelate">Pixelate / Redact</option>
                  <option value="posterize">Posterize</option>
                  <option value="threshold">Black &amp; White Threshold</option>
                  <option value="edge">Edge Detection</option>
                  <option value="sketch">Pencil Sketch</option>
                  <option value="emboss">Emboss</option>
                  <option value="halftone">Halftone</option>
                  <option value="vignette">Vignette</option>
                  <option value="grain">Film Grain</option>
                  <option value="solarize">Solarize</option>
                  <option value="protanopia">Color Blindness (Protanopia)</option>
                  <option value="remove-white">Remove White Background</option>
                  <option value="chroma-green">Green Screen Remover</option>
                </select>
              </label>

              {effect !== 'none' && (
                <label className="block text-[12px] font-bold">
                  Effect Intensity ({effectStrength})
                  <input type="range" min={2} max={40} value={effectStrength} onChange={(e) => setEffectStrength(Number(e.target.value))} className="w-full" />
                </label>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11.5px] font-bold">
                  Brightness ({brightness}%)
                  <input type="range" min={20} max={200} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full" />
                </label>
                <label className="text-[11.5px] font-bold">
                  Contrast ({contrast}%)
                  <input type="range" min={20} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full" />
                </label>
                <label className="text-[11.5px] font-bold">
                  Saturation ({saturation}%)
                  <input type="range" min={0} max={250} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full" />
                </label>
                <label className="text-[11.5px] font-bold">
                  Blur ({blur}px)
                  <input type="range" min={0} max={24} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full" />
                </label>
                <label className="text-[11.5px] font-bold">
                  Hue ({hue}&deg;)
                  <input type="range" min={-180} max={180} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="w-full" />
                </label>
                <label className="text-[11.5px] font-bold">
                  Corners ({radius > 500 ? 'Circle' : `${radius}px`})
                  <input type="range" min={0} max={160} value={Math.min(160, radius)} onChange={(e) => setRadius(Number(e.target.value))} className="w-full" />
                </label>
              </div>
            </div>

            {/* Text / Colors */}
            {(slug === 'meme-generator' ||
              slug === 'add-caption' ||
              slug === 'add-text-to-image' ||
              slug === 'image-watermark' ||
              isGeneratorOnly ||
              !!socialPreset) && (
              <div className="space-y-2 border-t border-[var(--line-soft)] pt-3">
                <label className="block text-[12px] font-bold">
                  {slug === 'code-to-image' ? 'Code Snippet' : 'Text / Headline'}
                  {slug === 'code-to-image' ? (
                    <textarea rows={4} value={topText} onChange={(e) => setTopText(e.target.value)} className="jk-textarea mt-1 w-full p-2 font-mono text-[12px]" />
                  ) : (
                    <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
                  )}
                </label>
                {slug === 'meme-generator' && (
                  <label className="block text-[12px] font-bold">
                    Bottom Caption
                    <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" />
                  </label>
                )}
                <div className="flex gap-3">
                  <label className="flex items-center gap-1.5 text-[11.5px] font-bold">
                    Color 1 <input type="color" value={tintColor1} onChange={(e) => setTintColor1(e.target.value)} />
                  </label>
                  <label className="flex items-center gap-1.5 text-[11.5px] font-bold">
                    Color 2 <input type="color" value={tintColor2} onChange={(e) => setTintColor2(e.target.value)} />
                  </label>
                </div>
              </div>
            )}

            {/* Split Grid controls */}
            {slug === 'image-split' && (
              <div className="grid grid-cols-2 gap-2 border-t border-[var(--line-soft)] pt-3">
                <label className="text-[12px] font-bold">
                  Columns
                  <input type="number" min={1} max={10} value={splitCols} onChange={(e) => setSplitCols(Number(e.target.value) || 2)} className="jk-input mt-1 w-full px-2 py-1" />
                </label>
                <label className="text-[12px] font-bold">
                  Rows
                  <input type="number" min={1} max={10} value={splitRows} onChange={(e) => setSplitRows(Number(e.target.value) || 2)} className="jk-input mt-1 w-full px-2 py-1" />
                </label>
              </div>
            )}

            {/* Export Controls */}
            <div className="space-y-2.5 border-t border-[var(--line-soft)] pt-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[12px] font-bold">
                  Format
                  <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="jk-select mt-1 w-full px-2 py-1.5">
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/webp">WebP</option>
                  </select>
                </label>
                <label className="text-[12px] font-bold">
                  Quality ({quality}%)
                  <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full" />
                </label>
              </div>

              <button type="button" onClick={handleDownload} className="jk-btn jk-btn-primary w-full py-2.5">
                <Download className="size-4" />
                {slug === 'image-split'
                  ? `Split & Download ZIP (${splitCols * splitRows} tiles)`
                  : slug === 'app-icon-generator'
                  ? 'Download App Icons ZIP'
                  : slug === 'image-to-ico' || slug === 'favicon-generator' || slug === 'text-favicon'
                  ? 'Download favicon.ico'
                  : 'Download Image'}
              </button>

              {isBatch && files.length > 1 && (
                <button type="button" onClick={handleBatchExport} className="jk-btn jk-btn-accent w-full py-2">
                  Process All {files.length} Images
                </button>
              )}
              {batchStatus && <p className="text-[12px] font-bold text-[var(--success)]">{batchStatus}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
