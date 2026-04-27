/**
 * Stage — Thừa kế theo pháp luật (Đ.649–Đ.652).
 *
 * Bao gồm cả xử lý thừa kế thế vị (Đ.652) ở nhánh con.
 */

import { citeMany } from '../citations';
import { collectSecondRank, collectThirdRank, findSubstitutes, formatVND, spouseEntitled } from '../helpers';
import type {
  CalcBlock,
  Case,
  Distribution,
  Person,
  ReasoningStep,
  ShareAllocation,
  Warning,
} from '../types';

export interface LegalSuccessionOutput {
  distributions: Distribution[];
  step: ReasoningStep;
  warnings: Warning[];
  /** Số suất thừa kế theo pháp luật — dùng tính Đ.644 (2/3 × suất). */
  legalShareUnit: number;
  /** Số người ở hàng được chia. */
  heirCount: number;
}

interface RankedHeir {
  person: Person;
  relationship: string;
  viaSubstitution?: { parentName: string };
  shareFraction: number; // tỷ lệ trong hàng (ví dụ thế vị: cùng chia phần của cha/mẹ)
}

/** Xây dựng danh sách người hưởng ở hàng 1 — có xử lý thế vị (Đ.652). */
function buildFirstRankHeirs(c: Case): { heirs: RankedHeir[]; notes: string[] } {
  const heirs: RankedHeir[] = [];
  const notes: string[] = [];
  const family = c.family;

  if (spouseEntitled(family)) {
    heirs.push({ person: family.spouse!, relationship: 'Vợ/chồng', shareFraction: 1 });
  }

  for (const p of family.parents) {
    if (!p.dateOfDeath && !p.disqualified && !p.renounced) {
      heirs.push({ person: p, relationship: 'Cha/mẹ', shareFraction: 1 });
    }
  }

  for (const childNode of family.children) {
    const alive = !childNode.person.dateOfDeath;
    if (alive && !childNode.person.disqualified && !childNode.person.renounced) {
      heirs.push({ person: childNode.person, relationship: 'Con', shareFraction: 1 });
    } else if (childNode.person.dateOfDeath) {
      // Thừa kế thế vị — cháu (hoặc chắt) chia phần của con đã mất
      const subs = findSubstitutes(childNode);
      if (subs.length > 0) {
        for (const sub of subs) {
          heirs.push({
            person: sub,
            relationship: 'Cháu/chắt (thế vị)',
            viaSubstitution: { parentName: childNode.person.name },
            shareFraction: 1 / subs.length, // chia đều phần của người quá cố
          });
        }
        notes.push(
          `${subs.length} người thế vị phần của ${childNode.person.name} (đã mất) theo Đ.652.`,
        );
      }
    } else if (childNode.person.disqualified) {
      notes.push(
        `${childNode.person.name} bị tước quyền hưởng (Đ.621) — cháu KHÔNG được thế vị (Đ.652 chỉ áp dụng cho con chết trước/cùng thời điểm).`,
      );
    } else if (childNode.person.renounced) {
      notes.push(`${childNode.person.name} từ chối nhận (Đ.620) — cháu KHÔNG được thế vị.`);
    }
  }

  return { heirs, notes };
}

export function applyLegalSuccession(c: Case, estate: number): LegalSuccessionOutput {
  const warnings: Warning[] = [];
  const distributions: Distribution[] = [];

  if (estate <= 0) {
    return {
      distributions,
      step: {
        stage: 'legal-succession',
        title: 'Thừa kế theo pháp luật',
        explanation: 'Không còn di sản để chia theo pháp luật.',
        citations: citeMany('Đ.649'),
      },
      warnings,
      legalShareUnit: 0,
      heirCount: 0,
    };
  }

  // Hàng 1
  let { heirs, notes } = buildFirstRankHeirs(c);
  let rankUsed = 1;

  if (heirs.length === 0) {
    // Hàng 2
    const second = collectSecondRank(c.family);
    heirs = second.map((p) => ({
      person: p,
      relationship: p.name.toString(), // placeholder; sẽ tinh chỉnh dưới
      shareFraction: 1,
    }));
    // Gán quan hệ tương đối đơn giản (không phân biệt con cụ thể)
    heirs = second.map((p) => ({
      person: p,
      relationship: 'Ông/bà hoặc anh/chị/em ruột',
      shareFraction: 1,
    }));
    rankUsed = 2;
    notes.push('Không có người ở hàng 1 — áp dụng hàng thừa kế thứ 2 (Đ.651 K3).');
  }

  if (heirs.length === 0) {
    // Hàng 3
    const third = collectThirdRank(c.family);
    heirs = third.map((p) => ({
      person: p,
      relationship: 'Cụ / bác-chú-cậu-cô-dì ruột',
      shareFraction: 1,
    }));
    rankUsed = 3;
    notes.push('Không có người ở hàng 2 — áp dụng hàng thừa kế thứ 3 (Đ.651 K3).');
  }

  if (heirs.length === 0) {
    warnings.push({
      severity: 'error',
      message:
        'Không tìm được người thừa kế ở cả 3 hàng. Di sản còn lại sẽ thuộc về Nhà nước (Đ.622).',
      citations: citeMany('Đ.622'),
    });
    return {
      distributions,
      step: {
        stage: 'legal-succession',
        title: 'Thừa kế theo pháp luật',
        explanation: `Không có người thừa kế. ${estate.toLocaleString('vi-VN')} VND thuộc về Nhà nước theo Đ.622.`,
        citations: citeMany('Đ.622', 'Đ.651'),
      },
      warnings,
      legalShareUnit: 0,
      heirCount: 0,
    };
  }

  // Tính suất: theo Đ.651 K2, người cùng hàng hưởng phần bằng nhau.
  // Với thế vị: cả nhóm cùng chia 1 suất (shareFraction < 1 đã biểu thị điều này).
  const totalFraction = heirs.reduce((s, h) => s + h.shareFraction, 0);
  const unit = estate / totalFraction; // giá trị 1 suất đầy đủ

  for (const h of heirs) {
    const value = unit * h.shareFraction;
    const share: ShareAllocation = {
      source: h.viaSubstitution ? 'substitution' : 'legal_succession',
      value,
      explanation: h.viaSubstitution
        ? `Thừa kế thế vị phần của ${h.viaSubstitution.parentName} theo Đ.652. Hưởng 1 suất / số người thế vị cùng nhóm.`
        : `Thừa kế theo pháp luật — hàng thừa kế thứ ${rankUsed} (Đ.651). Người cùng hàng hưởng phần bằng nhau.`,
      citations: h.viaSubstitution ? citeMany('Đ.651', 'Đ.652') : citeMany('Đ.651'),
    };
    distributions.push({
      beneficiaryName: h.person.name,
      relationship: h.relationship,
      shares: [share],
      totalValue: value,
      percentage: 0,
    });
  }

  // Build calc blocks
  const unitBlock: CalcBlock = {
    heading: `Suất thừa kế theo pháp luật (hàng ${rankUsed})`,
    lines: [
      { label: 'Di sản chia', value: formatVND(estate) },
      {
        label: 'Số suất đầy đủ',
        expr: heirs
          .map((h) => (h.shareFraction === 1 ? '1' : h.shareFraction.toString()))
          .join(' + '),
        value: formatFraction(totalFraction),
      },
      {
        label: 'Giá trị 1 suất',
        expr: `${formatVND(estate)} ÷ ${formatFraction(totalFraction)}`,
        value: formatVND(unit),
        emphasis: true,
      },
    ],
  };

  const allocationBlock: CalcBlock = {
    heading: 'Phân suất cho từng người',
    lines: heirs.map((h) => ({
      label: h.viaSubstitution
        ? `${h.person.name} (thế vị qua ${h.viaSubstitution.parentName})`
        : h.person.name,
      expr:
        h.shareFraction === 1
          ? `${formatVND(unit)} × 1`
          : `${formatVND(unit)} × ${formatFraction(h.shareFraction)}`,
      value: formatVND(unit * h.shareFraction),
    })),
  };

  return {
    distributions,
    step: {
      stage: 'legal-succession',
      title: `Thừa kế theo pháp luật (hàng ${rankUsed})`,
      explanation:
        `Áp dụng hàng thừa kế thứ ${rankUsed} (Đ.651). ${heirs.length} người hưởng. ` +
        `Mỗi suất = ${unit.toLocaleString('vi-VN')} VND. ` +
        (notes.length > 0 ? 'Ghi chú: ' + notes.join(' ') : ''),
      citations: citeMany('Đ.649', 'Đ.650', 'Đ.651', 'Đ.652'),
      calcBlocks: [unitBlock, allocationBlock],
      data: { rankUsed, unit, totalFraction, heirs: heirs.map((h) => ({ name: h.person.name, fraction: h.shareFraction })) },
    },
    warnings,
    legalShareUnit: unit,
    heirCount: heirs.length,
  };
}

/** Format a fraction as either integer or "p/q" / decimal. */
function formatFraction(v: number): string {
  if (Number.isInteger(v)) return v.toString();
  // Try common denominators: 2, 3, 4, 6
  for (const denom of [2, 3, 4, 6, 12]) {
    const num = v * denom;
    if (Math.abs(num - Math.round(num)) < 1e-9) {
      return `${Math.round(num)}/${denom}`;
    }
  }
  return v.toFixed(4);
}
