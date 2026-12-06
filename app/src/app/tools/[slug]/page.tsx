import React from 'react';
import { notFound } from 'next/navigation';
import { TOOL_BY_SLUG, TOOLS } from '@/data/catalog';
import { ToolWorkspace } from '@/components/tools/ToolWorkspace';

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) return { title: 'Tool | SentinelTools' };
  return {
    title: `${tool.name} | Free, No Upload | SentinelTools`,
    description: `${tool.desc} Runs locally in your browser.`,
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) notFound();
  return <ToolWorkspace tool={tool} />;
}
