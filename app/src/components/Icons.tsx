'use client';

import React from 'react';
import {
  Image as ImageIcon,
  FileText,
  Database,
  Code2,
  Type,
  Palette,
  GraduationCap,
  FolderOpen,
  Calculator,
  Briefcase,
  Megaphone,
  ShieldCheck,
  Film,
  Wrench,
  Sparkles,
  FileSpreadsheet,
  Terminal,
  Lock,
  Music,
  Scissors,
  Sliders,
  Layers,
  QrCode,
  Receipt,
  Share2,
  Globe2,
} from 'lucide-react';
import type { CategoryId } from '@/data/catalog';

export function CategoryIcon({
  category,
  className = 'size-3.5',
}: {
  category: CategoryId | string;
  className?: string;
}) {
  switch (category) {
    case 'images':
      return <ImageIcon className={className} strokeWidth={2.2} />;
    case 'pdf':
      return <FileText className={className} strokeWidth={2.2} />;
    case 'data':
      return <Database className={className} strokeWidth={2.2} />;
    case 'developer':
      return <Code2 className={className} strokeWidth={2.2} />;
    case 'text':
      return <Type className={className} strokeWidth={2.2} />;
    case 'design':
      return <Palette className={className} strokeWidth={2.2} />;
    case 'career':
      return <GraduationCap className={className} strokeWidth={2.2} />;
    case 'files':
      return <FolderOpen className={className} strokeWidth={2.2} />;
    case 'utilities':
      return <Calculator className={className} strokeWidth={2.2} />;
    case 'business':
      return <Briefcase className={className} strokeWidth={2.2} />;
    case 'social':
      return <Megaphone className={className} strokeWidth={2.2} />;
    case 'security':
      return <ShieldCheck className={className} strokeWidth={2.2} />;
    case 'media':
      return <Film className={className} strokeWidth={2.2} />;
    case 'network':
      return <Globe2 className={className} strokeWidth={2.2} />;
    default:
      return <Wrench className={className} strokeWidth={2.2} />;
  }
}

export function ToolIcon({
  slug,
  category,
  className = 'size-4',
}: {
  slug: string;
  category: CategoryId;
  className?: string;
}) {
  if (slug.includes('photo') || slug.includes('filter')) return <Sliders className={className} strokeWidth={2.1} />;
  if (slug.includes('screenshot')) return <Layers className={className} strokeWidth={2.1} />;
  if (slug.includes('csv')) return <FileSpreadsheet className={className} strokeWidth={2.1} />;
  if (slug.includes('qr') || slug.includes('barcode')) return <QrCode className={className} strokeWidth={2.1} />;
  if (slug.includes('invoice') || slug.includes('receipt') || slug.includes('bill')) return <Receipt className={className} strokeWidth={2.1} />;
  if (slug.includes('audio') || slug.includes('tone') || slug.includes('noise') || slug.includes('metronome')) return <Music className={className} strokeWidth={2.1} />;
  if (slug.includes('split') || slug.includes('trim') || slug.includes('crop')) return <Scissors className={className} strokeWidth={2.1} />;
  if (slug.includes('password') || slug.includes('encrypt') || slug.includes('secret') || slug.includes('key') || slug.includes('totp')) return <Lock className={className} strokeWidth={2.1} />;
  if (slug.includes('regex') || slug.includes('curl') || slug.includes('git') || slug.includes('sql')) return <Terminal className={className} strokeWidth={2.1} />;
  if (slug.includes('social') || slug.includes('thread') || slug.includes('instagram') || slug.includes('youtube')) return <Share2 className={className} strokeWidth={2.1} />;
  if (slug.includes('spark') || slug.includes('fancy')) return <Sparkles className={className} strokeWidth={2.1} />;
  return <CategoryIcon category={category} className={className} />;
}

export function BrandLogoMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="1" width="26" height="26" rx="6" fill="#181715" />
      <rect x="4" y="4" width="9" height="9" rx="2" fill="#f3b1a8" />
      <rect x="15" y="4" width="9" height="9" rx="2" fill="#a9b5ef" />
      <rect x="4" y="15" width="9" height="9" rx="2" fill="#f6dc84" />
      <rect x="15" y="15" width="9" height="9" rx="2" fill="#aee3c6" />
    </svg>
  );
}
