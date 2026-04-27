/**
 * Stage 3 — Kiểm tra tính hợp lệ của di chúc (Đ.630).
 */

import { citeMany } from '../citations';
import type { Case, ReasoningStep, Warning } from '../types';

export interface ValidateWillOutput {
  valid: boolean;
  reasons: string[];
  step: ReasoningStep;
  warnings: Warning[];
}

export function validateWill(c: Case): ValidateWillOutput {
  const warnings: Warning[] = [];

  if (!c.will) {
    return {
      valid: false,
      reasons: ['Không có di chúc — sẽ áp dụng thừa kế theo pháp luật (Đ.650 K1a).'],
      step: {
        stage: 'validate-will',
        title: 'Kiểm tra di chúc',
        explanation: 'Ca này không có di chúc. Toàn bộ di sản sẽ được chia theo pháp luật.',
        citations: citeMany('Đ.650'),
      },
      warnings,
    };
  }

  const w = c.will;
  const violations: string[] = [];

  // Đ.630 K1a — năng lực
  if (w.testatorCapacity === 'lacked_capacity') {
    violations.push('Người lập di chúc không minh mẫn/không đủ năng lực (vi phạm Đ.630 K1a).');
  } else if (w.testatorCapacity === 'uncertain') {
    warnings.push({
      severity: 'warning',
      message: 'Năng lực nhận thức của người lập di chúc chưa chắc chắn — cần chứng cứ y tế để xác định hiệu lực theo Đ.630 K1a.',
      citations: citeMany('Đ.630'),
    });
  }

  // Đ.630 K1a — không bị đe dọa
  if (w.duress) {
    violations.push('Di chúc được lập dưới sự đe dọa/cưỡng ép (vi phạm Đ.630 K1a).');
  }

  // Di chúc miệng — Đ.629, Đ.630 K5
  if (w.form === 'oral') {
    warnings.push({
      severity: 'info',
      message:
        'Di chúc miệng chỉ hợp pháp khi người lập bị đe dọa tính mạng, có ít nhất 2 người làm chứng ghi chép và công chứng trong 5 ngày làm việc (Đ.629, Đ.630 K5). Hệ thống không thể tự xác minh điều này — luật sư cần kiểm tra thủ tục.',
      citations: citeMany('Đ.629', 'Đ.630'),
    });
  }

  const valid = violations.length === 0;

  return {
    valid,
    reasons: valid
      ? ['Di chúc đáp ứng các điều kiện hình thức và nội dung theo Đ.630.']
      : violations,
    step: {
      stage: 'validate-will',
      title: 'Kiểm tra tính hợp lệ của di chúc',
      explanation: valid
        ? 'Di chúc được xem là hợp pháp. Di sản sẽ được phân chia theo nội dung di chúc (có kiểm tra Đ.644).'
        : `Di chúc KHÔNG hợp pháp vì: ${violations.join(' ')}. Sẽ chuyển sang thừa kế theo pháp luật (Đ.650 K1b).`,
      citations: citeMany('Đ.625', 'Đ.627', 'Đ.630', 'Đ.650'),
      data: { form: w.form, capacity: w.testatorCapacity, duress: w.duress, violations },
    },
    warnings,
  };
}
