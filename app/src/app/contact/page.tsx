'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Bug, Lightbulb, Heart, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [topic, setTopic] = useState('tool-request');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8">
      <header className="max-w-[672px] border-b border-[var(--edge)] pb-6">
        <h1 className="text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[72px]">
          Contact
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
          Report a bug, suggest a new browser tool, or send feedback. Please never attach
          private files — describe the issue or share a harmless sample instead.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Bug, title: 'Report a bug', desc: 'Tell us which tool, what you tried, and what happened.' },
          { icon: Lightbulb, title: 'Request a tool', desc: 'Need a converter, calculator, or studio workflow? Suggest it.' },
          { icon: Heart, title: 'Support local tools', desc: 'Every tool is free, fast, and runs directly in your browser.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card p-5">
              <span className="flex size-9 items-center justify-center rounded-[7px] border border-[var(--edge)] bg-[var(--yellow)] text-[#111]">
                <Icon className="size-4.5" />
              </span>
              <h2 className="mt-3 text-[15.5px] font-extrabold">{item.title}</h2>
              <p className="mt-1 text-[13px] text-[var(--ink-3)]">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!message.trim()) return;
          setSent(true);
          setMessage('');
        }}
        className="card p-6 space-y-4 max-w-xl"
      >
        <h2 className="text-[18px] font-extrabold flex items-center gap-2">
          <Mail className="size-4.5" /> Send a note
        </h2>
        <div className="space-y-1.5">
          <label className="text-[12.5px] font-bold text-[var(--ink-2)]">Topic</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="jk-select w-full px-3 py-2"
          >
            <option value="tool-request">Tool request</option>
            <option value="bug">Bug report</option>
            <option value="feedback">General feedback</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[12.5px] font-bold text-[var(--ink-2)]">Message</label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the tool or bug..."
            className="jk-textarea w-full p-3"
          />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="jk-btn jk-btn-primary">
            Save draft locally
          </button>
          <Link prefetch={false} href="/privacy/" className="text-[12.5px] font-semibold text-[var(--ink-3)] hover:underline">
            Read Privacy Center
          </Link>
        </div>
        {sent && (
          <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--success)]">
            <CheckCircle2 className="size-4" /> Recorded locally — this static build does not transmit network data.
          </p>
        )}
      </form>
    </div>
  );
}
