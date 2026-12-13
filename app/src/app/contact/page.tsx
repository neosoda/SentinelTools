'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Bug, Lightbulb, Heart, CheckCircle2 } from 'lucide-react';
import { useLang } from '@/lib/LangContext';

export default function ContactPage() {
  const { t } = useLang();
  const [topic, setTopic] = useState('tool-request');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 md:px-10 md:py-10 space-y-8">
      <header className="max-w-[672px] border-b border-[var(--edge)] pb-6">
        <h1 className="text-[48px] leading-[0.95] font-extrabold tracking-[-0.04em] md:text-[72px]">
          {t('contact')}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
          {t('contactIntro')}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Bug, title: t('contactBugTitle'), desc: t('contactBugDesc') },
          { icon: Lightbulb, title: t('contactReqTitle'), desc: t('contactReqDesc') },
          { icon: Heart, title: t('contactSupTitle'), desc: t('contactSupDesc') },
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
          <Mail className="size-4.5" /> {t('sendNote')}
        </h2>
        <div className="space-y-1.5">
          <label htmlFor="contact-topic" className="text-[12.5px] font-bold text-[var(--ink-2)]">{t('topic')}</label>
          <select
            id="contact-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="jk-select w-full px-3 py-2"
          >
            <option value="tool-request">{t('topicToolReq')}</option>
            <option value="bug">{t('topicBug')}</option>
            <option value="feedback">{t('topicFeedback')}</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-message" className="text-[12.5px] font-bold text-[var(--ink-2)]">{t('messageLabel')}</label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('messagePlaceholder')}
            className="jk-textarea w-full p-3"
          />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="jk-btn jk-btn-primary">
            {t('saveDraftLocally')}
          </button>
          <Link prefetch={false} href="/privacy/" className="text-[12.5px] font-semibold text-[var(--ink-3)] hover:underline">
            {t('readPrivacyCenter')}
          </Link>
        </div>
        {sent && (
          <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--success)]">
            <CheckCircle2 className="size-4" /> {t('draftSaved')}
          </p>
        )}
      </form>
    </div>
  );
}
