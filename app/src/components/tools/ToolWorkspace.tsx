'use client';

import React from 'react';
import type { ToolDef } from '@/data/catalog';
import { selectEngineKey, type EngineKey } from './engineRouting';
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

const ENGINES: Record<EngineKey, React.ComponentType<ToolEngineProps>> = {
  ImageEngine, PdfEngine, DataEngine, DevEngine, TextEngine, DesignEngine, FilesEngine,
  UtilitiesEngine, BusinessEngine, SecurityEngine, MediaEngine, NetworkEngine, SimpleEngine, PdfSimpleEngine,
};

export function ToolWorkspace({ tool }: { tool: ToolDef }) {
  const Engine = ENGINES[selectEngineKey(tool, SIMPLE_SPECS, PDF_SPECS)];
  return <ToolShell tool={tool} renderEngine={(props) => <Engine {...props} />} />;
}
