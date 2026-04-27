/**
 * Hiển thị kết quả tính thừa kế.
 * Ba block: Phân tích ca → Pipeline áp dụng (từng bước) → Bảng kết quả dự kiến.
 */

import { useState, type CSSProperties } from 'react';
import { formatVND } from '../domain/helpers';
import type { CalcBlock, Citation, Result, ShareSource } from '../domain/types';
import { Seal } from './Seal';

export function ResultView({ result }: { result: Result }) {
  const typeLabel = {
    by_will: 'Theo di chúc',
    by_law: 'Theo pháp luật',
    mixed: 'Hỗn hợp (di chúc + pháp luật)',
  }[result.successionType];

  return (
    <div className="result">
      <span className="corner corner-tl" aria-hidden="true" />
      <span className="corner corner-tr" aria-hidden="true" />
      <span className="corner corner-bl" aria-hidden="true" />
      <span className="corner corner-br" aria-hidden="true" />
      <Seal />

      {/* ─────── I. PHÂN TÍCH CA ─────── */}
      <div className="summary">
        <h2>I. Phân tích ca</h2>
        <p>
          Loại thừa kế áp dụng — <strong>{typeLabel}</strong>
        </p>
        <div className="totals">
          <div>
            <span className="label">Tổng di sản</span>
            <span className="value">{formatVND(result.totals.grossEstate)}</span>
          </div>
          <div>
            <span className="label">Đã trừ (nghĩa vụ + thờ cúng)</span>
            <span className="value">{formatVND(result.totals.deducted)}</span>
          </div>
          <div>
            <span className="label">Di sản chia</span>
            <span className="value net">{formatVND(result.totals.netEstate)}</span>
          </div>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <div className="warnings">
          <h3>Cảnh báo &amp; ghi chú</h3>
          <ul>
            {result.warnings.map((w, i) => (
              <li key={i} className={`warn-${w.severity}`}>
                <strong>
                  [{w.severity === 'error' ? 'LỖI' : w.severity === 'warning' ? 'Chú ý' : 'Thông tin'}]
                </strong>{' '}
                {w.message}
                {w.citations && w.citations.length > 0 && (
                  <span className="cites">
                    {' '}
                    ({w.citations.map((c) => c.code).join(', ')})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <h3 className="heirs-heading">Người thừa kế được xác định</h3>
      <ul className="heirs-list">
        {result.distribution.map((d, i) => {
          const sources = Array.from(new Set(d.shares.map((s) => s.source)));
          return (
            <li key={i} className="heir-item">
              <div className="heir-head">
                <strong>{d.beneficiaryName}</strong>
                <span className="heir-role">{d.relationship}</span>
              </div>
              <div className="heir-tags">
                {sources.map((src) => (
                  <span key={src} className={`heir-tag tag-${src}`}>
                    {sourceLabel(src)}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {/* ─────── II. PIPELINE ÁP DỤNG ─────── */}
      <h3>II. Pipeline áp dụng (từng bước)</h3>
      <ol className="reasoning">
        {result.reasoning.map((s, i) => (
          <ReasoningItem key={i} step={s} />
        ))}
      </ol>

      {/* ─────── III. BẢNG KẾT QUẢ DỰ KIẾN ─────── */}
      <h3>III. Bảng kết quả dự kiến</h3>
      <table className="distribution">
        <thead>
          <tr>
            <th>Người hưởng</th>
            <th>Quan hệ / Nguồn</th>
            <th>Giá trị (VND)</th>
            <th>Tỷ lệ</th>
          </tr>
        </thead>
        <tbody>
          {result.distribution.map((d, i) => {
            const pct = d.percentage * 100;
            return (
              <tr key={i}>
                <td>
                  <strong>{d.beneficiaryName}</strong>
                  <ul className="mini">
                    {d.shares.map((s, j) => (
                      <li key={j}>
                        <em>{sourceLabel(s.source)}:</em> {formatVND(s.value)} — {s.explanation}
                      </li>
                    ))}
                  </ul>
                </td>
                <td>{d.relationship}</td>
                <td className="num">{formatVND(d.totalValue)}</td>
                <td className="num pct">
                  {pct.toFixed(2)}%
                  <div
                    className="bar"
                    role="presentation"
                    style={
                      {
                        '--idx': i,
                        '--target-width': `${pct}%`,
                      } as CSSProperties
                    }
                  >
                    <div className="bar-fill" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function sourceLabel(source: ShareSource | string): string {
  return (
    {
      will: 'Theo di chúc',
      forced_heir: 'Bù Đ.644',
      legal_succession: 'Theo pháp luật',
      substitution: 'Thế vị Đ.652',
      bequest: 'Di tặng Đ.646',
    } as Record<string, string>
  )[source] ?? source;
}

function ReasoningItem({ step }: { step: Result['reasoning'][number] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const hasCalc = step.calcBlocks && step.calcBlocks.length > 0;
  return (
    <li>
      <h4>{step.title}</h4>
      <p>{step.explanation}</p>
      {hasCalc && (
        <details className="calc-panel">
          <summary>Chi tiết tính toán</summary>
          <div className="calc-panel-body">
            {step.calcBlocks!.map((block, i) => (
              <CalcBlockView key={i} block={block} />
            ))}
          </div>
        </details>
      )}
      {step.citations.length > 0 && (
        <div className="citations">
          {step.citations.map((c) => (
            <CitationChip
              key={c.code}
              citation={c}
              open={open[c.code] ?? false}
              onToggle={() => setOpen({ ...open, [c.code]: !open[c.code] })}
            />
          ))}
        </div>
      )}
    </li>
  );
}

function CalcBlockView({ block }: { block: CalcBlock }) {
  return (
    <div className="calc-block">
      {block.heading && <h5>{block.heading}</h5>}
      <table className="calc-table">
        <tbody>
          {block.lines.map((line, j) => (
            <tr key={j} className={line.emphasis ? 'calc-emphasis' : ''}>
              <th scope="row">{line.label}</th>
              <td className="calc-expr">{line.expr ?? ''}</td>
              <td className="calc-value">
                <span>{line.value}</span>
                {line.note && <small className="calc-note">{line.note}</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CitationChip({
  citation,
  open,
  onToggle,
}: {
  citation: Citation;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <span className={`chip ${open ? 'open' : ''}`}>
      <button type="button" onClick={onToggle}>
        {citation.code} — {citation.title}
      </button>
      {open && <div className="chip-body">{citation.text}</div>}
    </span>
  );
}
