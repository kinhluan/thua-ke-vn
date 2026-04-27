/**
 * Stage 1 — Tiền xử lý: tính giá trị di sản ban đầu.
 *
 * Xử lý tài sản chung vợ chồng (Đ.66 Luật HN&GĐ) — chỉ 1/2 thuộc di sản.
 */

import { citeMany } from '../citations';
import type { Case, ReasoningStep } from '../types';

export interface PreprocessOutput {
  grossEstate: number;
  marialDeducted: number; // phần đã trừ cho vợ/chồng còn sống từ tài sản chung
  step: ReasoningStep;
}

export function preprocess(c: Case): PreprocessOutput {
  let grossEstate = 0;
  let marialDeducted = 0;
  const breakdown: Array<{ id: string; description: string; value: number; isCommon: boolean }> = [];

  for (const asset of c.assets) {
    if (asset.isCommonMarital && c.family.spouse) {
      // Chỉ 1/2 thuộc di sản của người chết
      const half = asset.value / 2;
      grossEstate += half;
      marialDeducted += half;
      breakdown.push({
        id: asset.id,
        description: asset.description + ' (tài sản chung — 1/2)',
        value: half,
        isCommon: true,
      });
    } else {
      grossEstate += asset.value;
      breakdown.push({
        id: asset.id,
        description: asset.description,
        value: asset.value,
        isCommon: false,
      });
    }
  }

  const step: ReasoningStep = {
    stage: 'preprocess',
    title: 'Xác định di sản',
    explanation:
      marialDeducted > 0
        ? `Có ${breakdown.filter((b) => b.isCommon).length} tài sản chung vợ chồng — mỗi phần chia đôi, chỉ 1/2 thuộc di sản của người để lại di sản. Tổng di sản sau khi tách: ${grossEstate.toLocaleString('vi-VN')} VND.`
        : `Tổng giá trị di sản: ${grossEstate.toLocaleString('vi-VN')} VND.`,
    citations: citeMany('Đ.612'),
    data: { breakdown, grossEstate, marialDeducted },
  };

  return { grossEstate, marialDeducted, step };
}
