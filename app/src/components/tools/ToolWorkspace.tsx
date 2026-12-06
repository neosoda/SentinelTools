'use client';

import React from 'react';
import type { ToolDef } from '@/data/catalog';
import { ToolShell, type ToolEngineProps } from './ToolShell';
import { ImageEngine } from './engines/ImageEngine';
import { PdfEngine } from './engines/PdfEngine';
import { DataEngine } from './engines/DataEngine';
import { DevEngine } from './engines/DevEngine';
import { TextEngine } from './engines/TextEngine';
import { DesignEngine } from './engines/DesignEngine';
import { FilesEngine } from './engines/FilesEngine';
import { UtilitiesEngine } from './engines/UtilitiesEngine';
import { BusinessEngine } from './engines/BusinessEngine';
import { SecurityEngine } from './engines/SecurityEngine';
import { MediaEngine } from './engines/MediaEngine';
import { NetworkEngine } from './engines/NetworkEngine';
import { SimpleEngine, SIMPLE_SPECS } from './engines/SimpleEngine';
import { PdfSimpleEngine, PDF_SPECS } from './engines/PdfSimpleEngine';

function selectEngine(tool: ToolDef): React.ComponentType<ToolEngineProps> {
  const s = tool.slug;

  if (SIMPLE_SPECS[s]) return SimpleEngine;
  if (PDF_SPECS[s]) return PdfSimpleEngine;

  if (tool.primaryCategory === 'network' || s.startsWith('cidr-') || s.startsWith('ipv') || s.startsWith('dns') || s.startsWith('dhcp') || s === 'subnet-calculator' || s === 'ip-converter' || s === 'ip-range-to-cidr' || s === 'eui64-from-mac' || s === 'mac-formats' || s === 'reverse-zone' || s === 'random-ip' || s === 'ip-enumerate' || s === 'nth-ip' || s === 'ip-distance' || s === 'ip-validator' || s === 'ip-regex' || s === 'ip-representations' || s === 'ula-generator' || s === 'solicited-node' || s === 'nat64-address' || s === 'teredo-info' || s === 'vlsm-calculator' || s === 'supernet-calculator' || s === 'subnet-planner') {
    return NetworkEngine;
  }

  // Explicit cross-category slug routing for 100% accuracy
  if (
    s.startsWith('pdf-') ||
    s === 'images-to-pdf' ||
    s === 'text-to-pdf' ||
    s === 'markdown-to-pdf' ||
    s === 'html-to-pdf' ||
    s === 'docx-to-pdf' ||
    s === 'pptx-to-pdf'
  ) {
    return PdfEngine;
  }

  if (s === 'latex-editor') return TextEngine;
  if (s.startsWith('svg-')) return DesignEngine;

  if (
    [
      'tone-generator',
      'noise-generator',
      'frequency-sweep',
      'binaural-beats',
      'dtmf-generator',
      'metronome',
      'voice-recorder',
      'screen-recorder',
      'webcam-recorder',
      'extract-audio',
      'reverse-audio',
      'normalize-audio',
      'remove-silence',
      'stereo-to-mono',
      'mute-video',
    ].includes(s) ||
    s.startsWith('audio-') ||
    s.startsWith('video-')
  ) {
    return MediaEngine;
  }

  if (
    [
      'password-generator',
      'passphrase-generator',
      'pin-generator',
      'random-string',
      'random-hex',
      'random-base64',
      'secret-generator',
      'text-redactor',
      'encrypt-text',
      'decrypt-text',
      'encrypt-file',
      'decrypt-file',
      'totp-generator',
      'key-pair-generator',
      'ssh-key-generator',
      'rsa-key-generator',
    ].includes(s)
  ) {
    return SecurityEngine;
  }

  if (
    [
      'exif-viewer',
      'exif-remover',
      'webcam-photo',
      'code-to-image',
      'gif-maker',
      'gif-maker-media',
      'gif-frames',
      'background-generator',
      'mesh-gradient-generator',
      'pattern-generator',
      'noise-texture-generator',
      'social-image-maker',
      'social-image-resizer',
      'instagram-post-image',
      'instagram-story-image',
      'x-post-image',
      'x-header-image',
      'linkedin-post-image',
      'linkedin-banner-image',
      'youtube-thumbnail-image',
      'youtube-banner-image',
      'og-image-maker',
      'profile-picture-maker',
      'meme-generator',
      'add-caption',
      'add-text-to-image',
      'signature-extractor',
      'contact-sheet',
      'sprite-sheet-generator',
      'placeholder-image',
      'favicon-generator',
      'text-favicon',
      'app-icon-generator',
      'color-extractor',
      'image-palette',
    ].includes(s)
  ) {
    return ImageEngine;
  }

  if (
    [
      'file-inspector',
      'file-type-detector',
      'file-size-analyzer',
      'hex-viewer',
      'file-hash',
      'file-compare',
      'duplicate-files',
      'folder-inspector',
      'batch-rename',
      'zip-create',
      'zip-tool',
      'zip-browser',
    ].includes(s)
  ) {
    return FilesEngine;
  }

  if (
    [
      'csv-studio',
      'json-studio',
      'json-formatter',
      'json-minifier',
      'json-validator',
      'json-viewer',
      'json-schema',
      'json-diff',
      'json-sort-keys',
      'json-flatten',
      'json-unflatten',
      'json-escape',
      'json-unescape',
      'json-path',
      'json-to-typescript',
      'json-to-csv',
      'json-to-sql',
      'yaml-json',
      'yaml-formatter',
      'tsv-to-csv',
      'mock-data-generator',
      'mock-json',
      'mock-csv',
    ].includes(s) ||
    s.startsWith('csv-')
  ) {
    return DataEngine;
  }

  if (
    [
      'statistics-calculator',
      'standard-deviation',
      'percentile-calculator',
      'qr-generator',
      'wifi-qr',
      'vcard-qr',
      'qr-scanner',
      'barcode-generator',
      'ean-barcode',
      'upc-barcode',
      'timestamp-converter',
      'unix-timestamp',
      'number-base-converter',
      'aspect-ratio',
      'dpi-calculator',
      'resolution-calculator',
      'amount-in-words',
      'simple-interest',
      'vat-calculator',
      'mortgage-calculator',
    ].includes(s)
  ) {
    return UtilitiesEngine;
  }

  if (
    [
      'invoice-generator',
      'receipt-generator',
      'quote-generator',
      'bill-generator',
      'expense-report',
      'packing-slip',
      'purchase-order',
      'proforma-invoice',
      'credit-note',
      'invoice-hours',
      'profit-margin',
      'markup-calculator',
      'break-even-calculator',
      'revenue-calculator',
      'commission-calculator',
      'salary-calculator',
      'roi-calculator',
      'roas-calculator',
      'conversion-rate',
      'ctr-calculator',
      'cpm-calculator',
      'cpc-calculator',
      'freelance-rate-calculator',
    ].includes(s)
  ) {
    return BusinessEngine;
  }

  if (
    [
      'color-tools',
      'palette-generator',
      'contrast-checker',
      'color-blindness-simulator',
      'gradient-generator',
      'css-shadow',
      'text-shadow-generator',
      'border-radius',
      'glassmorphism-generator',
      'neumorphism-generator',
      'neo-brutalism-generator',
      'css-button-generator',
      'css-blob-generator',
      'css-noise-generator',
      'css-pattern-generator',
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
    ].includes(s)
  ) {
    return DesignEngine;
  }

  if (
    [
      'diff-checker',
      'text-diff',
      'markdown-diff',
      'jwt-decoder',
      'jwt-inspect',
      'jwt-generator',
      'base64',
      'base64-decode',
      'hash-generator',
      'uuid-generator',
      'nanoid-generator',
      'url-cleaner',
      'utm-cleaner',
      'utm-builder',
      'mime-lookup',
      'unicode-inspector',
    ].includes(s)
  ) {
    return DevEngine;
  }

  if (
    [
      'social-character-counter',
      'caption-formatter',
      'line-break-formatter',
      'hashtag-formatter',
      'thread-splitter',
      'lorem-ipsum',
      'camel-case',
      'pascal-case',
      'snake-case',
      'kebab-case',
      'constant-case',
      'dot-case',
      'path-case',
      'lowercase',
      'uppercase',
      'title-case',
      'sentence-case',
      'slug-generator',
      'whitespace-visualizer',
    ].includes(s)
  ) {
    return TextEngine;
  }

  // Fallback by primary category
  switch (tool.primaryCategory) {
    case 'images': return ImageEngine;
    case 'pdf': return PdfEngine;
    case 'data': return DataEngine;
    case 'developer': return DevEngine;
    case 'text': return TextEngine;
    case 'design': return DesignEngine;
    case 'files': return FilesEngine;
    case 'utilities': return UtilitiesEngine;
    case 'business': return BusinessEngine;
    case 'social': return TextEngine;
    case 'security': return SecurityEngine;
    case 'media': return MediaEngine;
    default: return TextEngine;
  }
}

export function ToolWorkspace({ tool }: { tool: ToolDef }) {
  const Engine = selectEngine(tool);
  return <ToolShell tool={tool} renderEngine={(props) => <Engine {...props} />} />;
}
