'use client';

import React, { useEffect, useState } from 'react';
import { Printer, Plus, Trash2 } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';

const DOC_SLUGS: Record<string, { title: string; prefix: string; showPrices: boolean }> = {
  'invoice-generator': { title: 'INVOICE', prefix: 'INV-001', showPrices: true },
  'receipt-generator': { title: 'RECEIPT', prefix: 'RCP-042', showPrices: true },
  'quote-generator': { title: 'QUOTE / ESTIMATE', prefix: 'QT-104', showPrices: true },
  'bill-generator': { title: 'BILL', prefix: 'BILL-019', showPrices: true },
  'expense-report': { title: 'EXPENSE REPORT', prefix: 'EXP-2026', showPrices: true },
  'packing-slip': { title: 'PACKING SLIP', prefix: 'PKG-088', showPrices: false },
  'purchase-order': { title: 'PURCHASE ORDER', prefix: 'PO-310', showPrices: true },
  'proforma-invoice': { title: 'PROFORMA INVOICE', prefix: 'PRO-007', showPrices: true },
  'credit-note': { title: 'CREDIT NOTE', prefix: 'CN-012', showPrices: true },
  'invoice-hours': { title: 'TIMESHEET INVOICE', prefix: 'TS-009', showPrices: true },
};

export function BusinessEngine({ tool }: ToolEngineProps) {
  const slug = tool.slug;
  const docCfg = DOC_SLUGS[slug];

  // Document builder state
  const [fromName, setFromName] = useState('Studio North LLC');
  const [toName, setToName] = useState('Acme Client Corp');
  const [docNum, setDocNum] = useState(docCfg?.prefix || 'INV-001');
  // Fixed SSR-safe default; real date set on mount (avoids hydration mismatch)
  const [docDate, setDocDate] = useState('2025-01-01');
  useEffect(() => {
    setDocDate(new Date().toISOString().slice(0, 10));
  }, []);
  const [taxPct, setTaxPct] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [currency, setCurrency] = useState('$');
  const [items, setItems] = useState([
    { desc: 'Product Design & Prototyping', qty: 12, rate: 120 },
    { desc: 'Frontend Implementation', qty: 18, rate: 110 },
  ]);

  // Business calculator state
  const [a, setA] = useState(40);
  const [b, setB] = useState(100);
  const [c, setC] = useState(2500);

  if (docCfg) {
    const subtotal = items.reduce((s, it) => s + it.qty * it.rate, 0);
    const tax = ((subtotal - discount) * taxPct) / 100;
    const total = Math.max(0, subtotal - discount + tax);

    return (
      <div className="space-y-5">
        <div className="flex justify-end no-print">
          <button type="button" onClick={() => window.print()} className="jk-btn jk-btn-primary">
            <Printer className="size-4" /> Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
          {/* Editor Controls */}
          <div className="card p-5 space-y-3 no-print h-fit">
            <h2 className="text-[14.5px] font-extrabold">Document Details</h2>
            <label className="block text-[12px] font-bold">From<input value={fromName} onChange={(e) => setFromName(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <label className="block text-[12px] font-bold">To / Client<input value={toName} onChange={(e) => setToName(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[12px] font-bold">Number<input value={docNum} onChange={(e) => setDocNum(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
              <label className="text-[12px] font-bold">Date<input type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            </div>
            {docCfg.showPrices && (
              <div className="grid grid-cols-3 gap-2">
                <label className="text-[12px] font-bold">Currency<input value={currency} onChange={(e) => setCurrency(e.target.value)} className="jk-input mt-1 w-full px-2 py-1.5" /></label>
                <label className="text-[12px] font-bold">Tax %<input type="number" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="jk-input mt-1 w-full px-2 py-1.5" /></label>
                <label className="text-[12px] font-bold">Discount<input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="jk-input mt-1 w-full px-2 py-1.5" /></label>
              </div>
            )}

            <div className="pt-2 space-y-2 border-t border-[var(--line-soft)]">
              <div className="flex items-center justify-between text-[12px] font-extrabold">
                <span>Line Items</span>
                <button
                  type="button"
                  onClick={() => setItems((prev) => [...prev, { desc: 'New item', qty: 1, rate: 50 }])}
                  className="jk-btn text-[11px] py-1 px-2"
                >
                  <Plus className="size-3" /> Add
                </button>
              </div>
              {items.map((it, idx) => (
                <div key={idx} className="space-y-1.5 rounded-[6px] border border-[var(--edge)] bg-[var(--paper)] p-2.5">
                  <div className="flex gap-1.5">
                    <input
                      value={it.desc}
                      onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))}
                      className="jk-input flex-1 px-2 py-1 text-[12px]"
                    />
                    <button type="button" onClick={() => setItems((arr) => arr.filter((_, i) => i !== idx))} className="p-1 text-[var(--danger)]">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      value={it.qty}
                      onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) } : x)))}
                      placeholder="Qty/Hrs"
                      className="jk-input px-2 py-1 text-[12px]"
                    />
                    {docCfg.showPrices && (
                      <input
                        type="number"
                        value={it.rate}
                        onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, rate: Number(e.target.value) } : x)))}
                        placeholder="Rate"
                        className="jk-input px-2 py-1 text-[12px]"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Printable Document Sheet */}
          <div className="card bg-white text-[#181715] p-8 space-y-6">
            <div className="flex items-start justify-between border-b-2 border-[#181715] pb-5">
              <div>
                <div className="text-[28px] font-black tracking-tight">{docCfg.title}</div>
                <div className="mt-1 font-mono text-[13px] text-[#6e6a62]">#{docNum} &middot; {docDate}</div>
              </div>
              <div className="text-right text-[13px]">
                <div className="font-extrabold">{fromName}</div>
                <div className="mt-1 text-[#6e6a62]">Bill To: <strong className="text-[#181715]">{toName}</strong></div>
              </div>
            </div>

            <table className="w-full text-left text-[13.5px]">
              <thead className="border-b border-[#d4cfc4] text-[11.5px] uppercase text-[#6e6a62]">
                <tr>
                  <th className="py-2">Description</th>
                  <th className="py-2 text-right">Qty</th>
                  {docCfg.showPrices && <th className="py-2 text-right">Unit Price</th>}
                  {docCfg.showPrices && <th className="py-2 text-right">Amount</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efebe3]">
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-3 font-semibold">{it.desc}</td>
                    <td className="py-3 text-right font-mono">{it.qty}</td>
                    {docCfg.showPrices && <td className="py-3 text-right font-mono">{currency}{it.rate.toFixed(2)}</td>}
                    {docCfg.showPrices && <td className="py-3 text-right font-mono font-bold">{currency}{(it.qty * it.rate).toFixed(2)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>

            {docCfg.showPrices && (
              <div className="ms-auto max-w-xs space-y-1.5 border-t border-[#d4cfc4] pt-4 text-[13.5px]">
                <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{currency}{subtotal.toFixed(2)}</span></div>
                {discount > 0 && <div className="flex justify-between text-[#12804a]"><span>Discount</span><span className="font-mono">-{currency}{discount.toFixed(2)}</span></div>}
                <div className="flex justify-between"><span>Tax ({taxPct}%)</span><span className="font-mono">{currency}{tax.toFixed(2)}</span></div>
                <div className="flex justify-between border-t-2 border-[#181715] pt-2 text-[18px] font-black">
                  <span>Total</span>
                  <span className="font-mono">{currency}{total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Business Financial Calculators
  const metrics = (() => {
    switch (slug) {
      case 'profit-margin':
        return {
          lA: 'Cost ($)', lB: 'Selling Price ($)', lC: 'Units Sold',
          cards: [
            ['Gross Profit / Unit', `$${(b - a).toFixed(2)}`],
            ['Profit Margin', `${b ? (((b - a) / b) * 100).toFixed(2) : 0}%`],
            ['Markup', `${a ? (((b - a) / a) * 100).toFixed(2) : 0}%`],
            ['Total Profit', `$${((b - a) * c).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
          ],
        };
      case 'markup-calculator': {
        const sell = a * (1 + b / 100);
        return {
          lA: 'Cost ($)', lB: 'Markup (%)', lC: 'Units',
          cards: [
            ['Selling Price', `$${sell.toFixed(2)}`],
            ['Profit per Unit', `$${(sell - a).toFixed(2)}`],
            ['Gross Margin', `${sell ? (((sell - a) / sell) * 100).toFixed(2) : 0}%`],
            ['Total Revenue', `$${(sell * c).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
          ],
        };
      }
      case 'break-even-calculator': {
        const contrib = Math.max(0.01, b - a);
        const units = Math.ceil(c / contrib);
        return {
          lA: 'Variable Cost / Unit ($)', lB: 'Price / Unit ($)', lC: 'Fixed Costs ($)',
          cards: [
            ['Break-even Units', units.toLocaleString('en-US')],
            ['Break-even Revenue', `$${(units * b).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Contribution / Unit', `$${contrib.toFixed(2)}`],
            ['Contribution Ratio', `${b ? ((contrib / b) * 100).toFixed(1) : 0}%`],
          ],
        };
      }
      case 'salary-calculator':
        return {
          lA: 'Hourly Rate ($)', lB: 'Hours / Week', lC: 'Weeks / Year',
          cards: [
            ['Annual Salary', `$${(a * b * Math.min(52, c || 52)).toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
            ['Monthly (approx)', `$${((a * b * Math.min(52, c || 52)) / 12).toLocaleString('en-US', { maximumFractionDigits: 0 })}`],
            ['Weekly Pay', `$${(a * b).toFixed(2)}`],
            ['Daily (8h)', `$${(a * 8).toFixed(2)}`],
          ],
        };
      case 'freelance-rate-calculator': {
        const billableHrs = Math.max(1, b * 46);
        const rate = (c + a * 12) / billableHrs;
        return {
          lA: 'Monthly Overhead ($)', lB: 'Billable Hours / Week', lC: 'Target Annual Income ($)',
          cards: [
            ['Minimum Hourly Rate', `$${rate.toFixed(2)}/hr`],
            ['Day Rate (8h)', `$${(rate * 8).toFixed(0)}`],
            ['Monthly Target', `$${((c + a * 12) / 12).toFixed(0)}`],
            ['Billable Hours / Year', `${billableHrs} hrs`],
          ],
        };
      }
      case 'roi-calculator':
      case 'roas-calculator':
        return {
          lA: 'Cost / Ad Spend ($)', lB: 'Return / Revenue ($)', lC: 'Months',
          cards: [
            ['Net Gain', `$${(b - a).toFixed(2)}`],
            ['ROI', `${a ? (((b - a) / a) * 100).toFixed(2) : 0}%`],
            ['ROAS', `${a ? (b / a).toFixed(2) : 0}x`],
            ['Annualized Return', `${a && c ? ((((b - a) / a) * (12 / c)) * 100).toFixed(1) : 0}%`],
          ],
        };
      case 'conversion-rate':
      case 'ctr-calculator':
      case 'cpm-calculator':
      case 'cpc-calculator':
        return {
          lA: 'Impressions / Visits', lB: 'Clicks / Conversions', lC: 'Spend ($)',
          cards: [
            ['Rate (CTR / CVR)', `${a ? ((b / a) * 100).toFixed(2) : 0}%`],
            ['CPM (per 1k)', `$${a ? ((c / a) * 1000).toFixed(2) : 0}`],
            ['CPC / CPA', `$${b ? (c / b).toFixed(2) : 0}`],
            ['Total Spend', `$${c.toLocaleString('en-US')}`],
          ],
        };
      default:
        return {
          lA: 'Base Value ($)', lB: 'Rate (%)', lC: 'Volume / Units',
          cards: [
            ['Commission / Fee', `$${((a * b) / 100).toFixed(2)}`],
            ['Total Revenue', `$${(a * c).toLocaleString('en-US')}`],
            ['Net After Rate', `$${(a * c * (1 - b / 100)).toLocaleString('en-US', { maximumFractionDigits: 2 })}`],
            ['Effective Rate', `${b}%`],
          ],
        };
    }
  })();

  return (
    <div className="card p-6 space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="text-[12.5px] font-bold">
          {metrics.lA}
          <input type="number" value={a} onChange={(e) => setA(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
        </label>
        <label className="text-[12.5px] font-bold">
          {metrics.lB}
          <input type="number" value={b} onChange={(e) => setB(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
        </label>
        <label className="text-[12.5px] font-bold">
          {metrics.lC}
          <input type="number" value={c} onChange={(e) => setC(Number(e.target.value))} className="jk-input mt-1 w-full px-3 py-2 font-mono" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {metrics.cards.map(([label, val]) => (
          <div key={label} className="rounded-[8px] border border-[var(--edge)] bg-[var(--paper)] p-4">
            <div className="text-[11.5px] font-bold text-[var(--ink-3)]">{label}</div>
            <div className="mt-1 font-mono text-[24px] font-black">{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
