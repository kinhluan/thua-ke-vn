/**
 * Stage 4 — Xử lý di sản thờ cúng (Đ.645) và di tặng (Đ.646).
 *
 * Chỉ áp dụng khi có di chúc hợp lệ ghi rõ các khoản này.
 * Đ.645 K3: nếu toàn bộ di sản không đủ thanh toán nghĩa vụ → không được
 * dành phần thờ cúng.
 */

import { citeMany } from '../citations';
import type { Case, Distribution, ReasoningStep, ShareAllocation, Warning } from '../types';

export interface WorshipBequestsOutput {
  estateAfter: number;
  worshipSet: number; // số tiền dành cho thờ cúng
  bequestsTotal: number; // tổng di tặng
  step: ReasoningStep;
  distributions: Distribution[]; // người nhận di tặng
  warnings: Warning[];
}

export function applyWorshipAndBequests(
  c: Case,
  estate: number,
  willIsValid: boolean,
  hadObligationShortfall: boolean,
): WorshipBequestsOutput {
  const warnings: Warning[] = [];
  const distributions: Distribution[] = [];

  if (!c.will || !willIsValid) {
    return {
      estateAfter: estate,
      worshipSet: 0,
      bequestsTotal: 0,
      step: {
        stage: 'worship-bequests',
        title: 'Di sản thờ cúng & di tặng',
        explanation: 'Không áp dụng do không có di chúc hợp lệ quy định các khoản này.',
        citations: citeMany('Đ.645', 'Đ.646'),
      },
      distributions,
      warnings,
    };
  }

  let remaining = estate;
  let worshipSet = 0;
  let bequestsTotal = 0;

  // Đ.645 — di sản thờ cúng
  if (c.will.ancestralWorship) {
    const requested = c.will.ancestralWorship.value;
    if (hadObligationShortfall) {
      warnings.push({
        severity: 'error',
        message:
          'Do di sản không đủ thanh toán nghĩa vụ, phần di sản thờ cúng theo di chúc không được giữ lại (Đ.645 K3).',
        citations: citeMany('Đ.645'),
      });
    } else {
      const allocated = Math.min(requested, remaining);
      worshipSet = allocated;
      remaining -= allocated;
      if (allocated < requested) {
        warnings.push({
          severity: 'warning',
          message: `Di sản không đủ để dành toàn bộ phần thờ cúng (${requested.toLocaleString('vi-VN')} VND theo di chúc). Chỉ dành được ${allocated.toLocaleString('vi-VN')} VND.`,
          citations: citeMany('Đ.645'),
        });
      }
    }
  }

  // Đ.646 — di tặng
  if (c.will.bequests && c.will.bequests.length > 0) {
    for (const bq of c.will.bequests) {
      const allocated = Math.min(bq.value, remaining);
      bequestsTotal += allocated;
      remaining -= allocated;
      const share: ShareAllocation = {
        source: 'bequest',
        value: allocated,
        explanation: `Được di tặng ${bq.description} theo Đ.646. Người được di tặng không phải thực hiện nghĩa vụ tài sản (trừ khi di sản không đủ thanh toán nghĩa vụ — Đ.646 K3).`,
        citations: citeMany('Đ.646'),
      };
      distributions.push({
        beneficiaryName: bq.recipientName,
        relationship: 'Người được di tặng',
        shares: [share],
        totalValue: allocated,
        percentage: 0, // sẽ tính ở cuối pipeline
      });
      if (allocated < bq.value) {
        warnings.push({
          severity: 'warning',
          message: `Di tặng cho "${bq.recipientName}" không đủ: di chúc ghi ${bq.value.toLocaleString('vi-VN')} VND, thực tế ${allocated.toLocaleString('vi-VN')} VND.`,
          citations: citeMany('Đ.646'),
        });
      }
    }
  }

  return {
    estateAfter: remaining,
    worshipSet,
    bequestsTotal,
    step: {
      stage: 'worship-bequests',
      title: 'Di sản thờ cúng & di tặng',
      explanation: `Đã dành ${worshipSet.toLocaleString('vi-VN')} VND cho thờ cúng (Đ.645) và ${bequestsTotal.toLocaleString('vi-VN')} VND di tặng (Đ.646). Còn lại ${remaining.toLocaleString('vi-VN')} VND để phân chia.`,
      citations: citeMany('Đ.645', 'Đ.646'),
      data: { worshipSet, bequestsTotal, remaining },
    },
    distributions,
    warnings,
  };
}
