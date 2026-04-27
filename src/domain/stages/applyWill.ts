/**
 * Stage — Phân chia theo di chúc hợp lệ (Đ.659).
 *
 * Xử lý 3 kiểu phân bổ: specific_asset, percentage, fixed_amount.
 * Phần di sản không được định đoạt → chuyển về thừa kế theo pháp luật
 * (Đ.650 K2a).
 */

import { citeMany } from '../citations';
import type { Case, Distribution, PersonId, ReasoningStep, ShareAllocation, Warning } from '../types';

export interface ApplyWillOutput {
  distributions: Distribution[];
  remainderEstate: number; // phần chưa định đoạt → theo pháp luật
  step: ReasoningStep;
  warnings: Warning[];
}

function findPersonName(c: Case, id: PersonId): string | null {
  const candidates = [
    c.family.spouse,
    ...c.family.parents,
    ...c.family.siblings,
    ...c.family.grandparents,
    ...c.family.greatGrandparents,
    ...c.family.uncleAunts,
  ].filter(Boolean) as { id: string; name: string }[];

  // Duyệt children tree
  function walk(nodes: typeof c.family.children): { id: string; name: string }[] {
    const out: { id: string; name: string }[] = [];
    for (const n of nodes) {
      out.push({ id: n.person.id, name: n.person.name });
      if (n.descendants) out.push(...walk(n.descendants));
    }
    return out;
  }
  candidates.push(...walk(c.family.children));

  return candidates.find((p) => p.id === id)?.name ?? null;
}

export function applyWill(c: Case, estate: number): ApplyWillOutput {
  const warnings: Warning[] = [];
  const distributions: Distribution[] = [];

  if (!c.will || estate <= 0) {
    return {
      distributions,
      remainderEstate: estate,
      step: {
        stage: 'apply-will',
        title: 'Phân chia theo di chúc',
        explanation: 'Không áp dụng.',
        citations: citeMany('Đ.659'),
      },
      warnings,
    };
  }

  let remaining = estate;
  const assignments: Array<{ name: string; value: number; note: string }> = [];

  for (const prov of c.will.provisions) {
    const name =
      prov.beneficiaryId === 'external'
        ? prov.beneficiaryName ?? '(người ngoài không rõ tên)'
        : findPersonName(c, prov.beneficiaryId) ?? prov.beneficiaryName ?? '(không xác định)';

    let value = 0;
    let note = '';

    switch (prov.allocation.kind) {
      case 'specific_asset': {
        const ids = new Set(prov.allocation.assetIds);
        const matchingAssets = c.assets.filter((a) => ids.has(a.id));
        // Cho tài sản chung vợ chồng: chỉ tính 1/2
        value = matchingAssets.reduce(
          (s, a) => s + (a.isCommonMarital ? a.value / 2 : a.value),
          0,
        );
        note = `Được hưởng ${matchingAssets.length} tài sản cụ thể theo di chúc.`;
        break;
      }
      case 'percentage': {
        value = estate * (prov.allocation.percent / 100);
        note = `Được hưởng ${prov.allocation.percent}% di sản theo di chúc.`;
        break;
      }
      case 'fixed_amount': {
        value = prov.allocation.amount;
        note = `Được hưởng ${value.toLocaleString('vi-VN')} VND theo di chúc.`;
        break;
      }
    }

    if (value > remaining) {
      warnings.push({
        severity: 'warning',
        message: `Phần cho "${name}" theo di chúc (${value.toLocaleString('vi-VN')} VND) vượt quá di sản còn lại. Chỉ được hưởng ${remaining.toLocaleString('vi-VN')} VND.`,
        citations: citeMany('Đ.643', 'Đ.659'),
      });
      value = remaining;
    }
    remaining -= value;

    const share: ShareAllocation = {
      source: 'will',
      value,
      explanation: note + ' (Đ.659).',
      citations: citeMany('Đ.643', 'Đ.659'),
    };

    const existing = distributions.find((d) => d.beneficiaryName === name);
    if (existing) {
      existing.shares.push(share);
      existing.totalValue += value;
    } else {
      distributions.push({
        beneficiaryName: name,
        relationship: prov.beneficiaryId === 'external' ? 'Người ngoài gia đình' : 'Theo di chúc',
        shares: [share],
        totalValue: value,
        percentage: 0,
      });
    }

    assignments.push({ name, value, note });
  }

  return {
    distributions,
    remainderEstate: remaining,
    step: {
      stage: 'apply-will',
      title: 'Phân chia theo di chúc',
      explanation:
        `Phân chia ${estate - remaining} VND theo di chúc cho ${distributions.length} người. ` +
        (remaining > 0
          ? `Còn ${remaining.toLocaleString('vi-VN')} VND chưa được định đoạt — sẽ áp dụng thừa kế theo pháp luật (Đ.650 K2a).`
          : 'Toàn bộ di sản đã được định đoạt.'),
      citations: citeMany('Đ.643', 'Đ.650', 'Đ.659'),
      data: { assignments, remaining },
    },
    warnings,
  };
}
