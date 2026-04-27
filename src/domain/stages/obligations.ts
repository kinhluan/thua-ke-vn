/**
 * Stage 2 — Thanh toán nghĩa vụ tài sản theo thứ tự Đ.658.
 */

import { citeMany } from '../citations';
import type { Case, ObligationCategory, ReasoningStep, Warning } from '../types';

const PRIORITY: Record<ObligationCategory, number> = {
  funeral: 1,
  unpaid_alimony: 2,
  estate_preservation: 3,
  dependent_allowance: 4,
  unpaid_wages: 5,
  damages: 6,
  state_taxes: 7,
  other_debts: 8,
  fines: 9,
  other: 10,
};

const LABELS: Record<ObligationCategory, string> = {
  funeral: 'Chi phí mai táng',
  unpaid_alimony: 'Tiền cấp dưỡng còn thiếu',
  estate_preservation: 'Chi phí bảo quản di sản',
  dependent_allowance: 'Tiền trợ cấp người sống nương nhờ',
  unpaid_wages: 'Tiền công lao động',
  damages: 'Tiền bồi thường thiệt hại',
  state_taxes: 'Thuế và khoản nộp NSNN',
  other_debts: 'Các khoản nợ khác',
  fines: 'Tiền phạt',
  other: 'Khoản chi phí khác',
};

export interface DeductObligationsOutput {
  totalDeducted: number;
  estateAfterObligations: number;
  step: ReasoningStep;
  warnings: Warning[];
}

export function deductObligations(c: Case, grossEstate: number): DeductObligationsOutput {
  const warnings: Warning[] = [];
  if (c.obligations.length === 0) {
    return {
      totalDeducted: 0,
      estateAfterObligations: grossEstate,
      step: {
        stage: 'obligations',
        title: 'Thanh toán nghĩa vụ tài sản',
        explanation: 'Ca này không có nghĩa vụ tài sản nào cần thanh toán từ di sản.',
        citations: citeMany('Đ.615', 'Đ.658'),
      },
      warnings,
    };
  }

  // Sắp xếp theo thứ tự ưu tiên Đ.658
  const sorted = [...c.obligations].sort((a, b) => PRIORITY[a.category] - PRIORITY[b.category]);

  let remaining = grossEstate;
  let totalDeducted = 0;
  const paymentBreakdown: Array<{ label: string; amount: number; paid: number; unpaid: number }> = [];

  for (const ob of sorted) {
    const paid = Math.min(remaining, ob.amount);
    const unpaid = ob.amount - paid;
    paymentBreakdown.push({
      label: `${LABELS[ob.category]} — ${ob.description}`,
      amount: ob.amount,
      paid,
      unpaid,
    });
    remaining -= paid;
    totalDeducted += paid;
    if (unpaid > 0) {
      warnings.push({
        severity: 'warning',
        message: `Không đủ di sản để thanh toán đầy đủ "${ob.description}" — còn thiếu ${unpaid.toLocaleString('vi-VN')} VND. Theo Đ.615 K3, người thừa kế chỉ thực hiện nghĩa vụ trong phạm vi di sản đã nhận.`,
        citations: citeMany('Đ.615', 'Đ.658'),
      });
    }
  }

  return {
    totalDeducted,
    estateAfterObligations: Math.max(0, remaining),
    step: {
      stage: 'obligations',
      title: 'Thanh toán nghĩa vụ tài sản',
      explanation: `Trừ ${totalDeducted.toLocaleString('vi-VN')} VND nghĩa vụ theo thứ tự ưu tiên Đ.658. Di sản còn lại để phân chia: ${remaining.toLocaleString('vi-VN')} VND.`,
      citations: citeMany('Đ.615', 'Đ.658'),
      data: { paymentBreakdown, totalDeducted, remaining },
    },
    warnings,
  };
}
