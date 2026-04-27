/**
 * Orchestrator — điều phối chuỗi stage tính thừa kế.
 *
 * Trình tự:
 *   1. preprocess      → xác định di sản (xử lý tài sản chung vợ chồng)
 *   2. deductObligations → trừ nghĩa vụ (Đ.658)
 *   3. validateWill    → kiểm tra di chúc hợp lệ (Đ.630)
 *   4. worshipBequests → di sản thờ cúng (Đ.645) + di tặng (Đ.646)
 *   5. legalSuccession (pre-calc suất) → cần cho Đ.644
 *   6. applyWill       → phân theo di chúc (nếu hợp lệ)
 *   7. forcedHeirs     → cưỡng chế Đ.644
 *   8. legalSuccession (phần dư) → nếu di chúc không phủ toàn bộ
 *   9. finalize        → aggregate + compute percentages
 */

import { applyWill } from './stages/applyWill';
import { enforceForcedHeirs } from './stages/forcedHeirs';
import { applyLegalSuccession } from './stages/legalSuccession';
import { deductObligations } from './stages/obligations';
import { preprocess } from './stages/preprocess';
import { validateWill } from './stages/validateWill';
import { applyWorshipAndBequests } from './stages/worshipAndBequests';
import type { Case, Distribution, ReasoningStep, Result, Warning } from './types';

export function calculateInheritance(c: Case): Result {
  const reasoning: ReasoningStep[] = [];
  const warnings: Warning[] = [];
  let allDistributions: Distribution[] = [];

  // 1. Preprocess
  const pre = preprocess(c);
  reasoning.push(pre.step);

  // 2. Obligations
  const obl = deductObligations(c, pre.grossEstate);
  reasoning.push(obl.step);
  warnings.push(...obl.warnings);
  const hadShortfall = obl.warnings.length > 0;

  // 3. Validate will
  const wv = validateWill(c);
  reasoning.push(wv.step);
  warnings.push(...wv.warnings);

  // 4. Worship + bequests (chỉ nếu di chúc hợp lệ)
  const wb = applyWorshipAndBequests(c, obl.estateAfterObligations, wv.valid, hadShortfall);
  reasoning.push(wb.step);
  warnings.push(...wb.warnings);
  allDistributions.push(...wb.distributions);

  const estateForMainDivision = wb.estateAfter;

  // 5. Tính trước suất theo pháp luật (dùng cho Đ.644)
  //    Giả định: nếu không có di chúc hoặc di chúc không hợp lệ,
  //    toàn bộ estate áp dụng pháp luật. Nếu có di chúc hợp lệ,
  //    suất pháp luật được tính trên estate trước khi áp dụng di chúc.
  let legalShareUnit = 0;
  const peekLegal = applyLegalSuccession(c, estateForMainDivision);
  legalShareUnit = peekLegal.legalShareUnit;

  // 6. Apply will (nếu hợp lệ)
  let successionType: Result['successionType'] = 'by_law';
  let remainderAfterWill = estateForMainDivision;

  if (wv.valid && c.will) {
    const aw = applyWill(c, estateForMainDivision);
    reasoning.push(aw.step);
    warnings.push(...aw.warnings);
    allDistributions.push(...aw.distributions);
    remainderAfterWill = aw.remainderEstate;
    successionType = remainderAfterWill > 0 ? 'mixed' : 'by_will';

    // 7. Forced heirs (Đ.644) — chỉ khi có di chúc hợp lệ
    const fh = enforceForcedHeirs(
      c,
      estateForMainDivision,
      legalShareUnit,
      peekLegal.heirCount,
      allDistributions,
    );
    reasoning.push(fh.step);
    warnings.push(...fh.warnings);
    allDistributions = fh.distributions;
  }

  // 8. Legal succession cho phần dư (hoặc toàn bộ nếu không có di chúc hợp lệ)
  if (remainderAfterWill > 0) {
    const ls = applyLegalSuccession(c, remainderAfterWill);
    reasoning.push(ls.step);
    warnings.push(...ls.warnings);
    // Merge với distribution hiện có (cùng người → cộng dồn)
    for (const newDist of ls.distributions) {
      const existing = allDistributions.find((d) => d.beneficiaryName === newDist.beneficiaryName);
      if (existing) {
        existing.shares.push(...newDist.shares);
        existing.totalValue += newDist.totalValue;
      } else {
        allDistributions.push(newDist);
      }
    }
  }

  // 9. Finalize — tính % và tổng
  const netEstate = pre.grossEstate - obl.totalDeducted - wb.worshipSet;
  const sumDistributed = allDistributions.reduce((s, d) => s + d.totalValue, 0);

  for (const d of allDistributions) {
    d.percentage = sumDistributed > 0 ? d.totalValue / sumDistributed : 0;
  }

  // Sắp xếp: người được nhiều nhất lên đầu
  allDistributions.sort((a, b) => b.totalValue - a.totalValue);

  reasoning.push({
    stage: 'finalize',
    title: 'Tổng kết phân chia',
    explanation: `Tổng di sản ${pre.grossEstate.toLocaleString('vi-VN')} VND, trừ ${obl.totalDeducted.toLocaleString('vi-VN')} VND nghĩa vụ, ${wb.worshipSet.toLocaleString('vi-VN')} VND thờ cúng, còn ${netEstate.toLocaleString('vi-VN')} VND chia cho ${allDistributions.length} người.`,
    citations: [],
    data: { netEstate, distributionCount: allDistributions.length },
  });

  return {
    successionType,
    reasoning,
    distribution: allDistributions,
    warnings,
    totals: {
      grossEstate: pre.grossEstate,
      deducted: obl.totalDeducted + wb.worshipSet,
      netEstate,
    },
  };
}
