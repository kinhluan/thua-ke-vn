/**
 * Stage — Người thừa kế không phụ thuộc nội dung di chúc (Đ.644).
 *
 * Bắt buộc: con chưa thành niên, cha mẹ, vợ/chồng, con thành niên không
 * có khả năng lao động. Mỗi người được ít nhất 2/3 × suất thừa kế theo
 * pháp luật.
 *
 * Cách bù: nếu di chúc cho họ ít hơn mức bắt buộc, phần thiếu được lấy
 * bằng cách cắt giảm tỷ lệ từ các bên được hưởng theo di chúc.
 */

import { citeMany } from '../citations';
import { formatVND, spouseEntitled } from '../helpers';
import type {
  CalcBlock,
  Case,
  Distribution,
  Person,
  ReasoningStep,
  ShareAllocation,
  Warning,
} from '../types';

export interface ForcedHeirsOutput {
  distributions: Distribution[]; // đã điều chỉnh
  adjustments: Array<{ name: string; topUp: number }>;
  step: ReasoningStep;
  warnings: Warning[];
}

function collectForcedHeirs(c: Case): Person[] {
  const list: Person[] = [];

  // Vợ/chồng
  if (spouseEntitled(c.family)) list.push(c.family.spouse!);

  // Cha, mẹ
  for (const p of c.family.parents) {
    if (!p.dateOfDeath && !p.disqualified && !p.renounced) list.push(p);
  }

  // Con chưa thành niên HOẶC con thành niên không có khả năng lao động
  function walk(nodes: typeof c.family.children) {
    for (const n of nodes) {
      const p = n.person;
      if (p.dateOfDeath || p.disqualified || p.renounced) continue;
      if (p.isMinor || p.isDependent) list.push(p);
    }
  }
  walk(c.family.children);

  return list;
}

export function enforceForcedHeirs(
  c: Case,
  netEstateForDivision: number,
  legalShareUnit: number,
  legalHeirCount: number,
  existing: Distribution[],
): ForcedHeirsOutput {
  const warnings: Warning[] = [];
  const forced = collectForcedHeirs(c);

  if (forced.length === 0 || !c.will) {
    return {
      distributions: existing,
      adjustments: [],
      step: {
        stage: 'forced-heirs',
        title: 'Người thừa kế không phụ thuộc nội dung di chúc',
        explanation:
          forced.length === 0
            ? 'Không có người thuộc diện Đ.644 (con chưa thành niên, cha mẹ, vợ/chồng, con không có khả năng lao động).'
            : 'Không có di chúc để đối chiếu — quyền Đ.644 không phát sinh.',
        citations: citeMany('Đ.644'),
        calcBlocks: [
          {
            heading: 'Đối chiếu Đ.644',
            lines: [
              {
                label: 'Số người thuộc diện Đ.644',
                value: forced.length.toString(),
                note:
                  forced.length === 0
                    ? 'Không có người (con chưa thành niên, cha mẹ, vợ/chồng, con mất KN lao động).'
                    : 'Có người nhưng không có di chúc để đối chiếu.',
              },
            ],
          },
        ],
      },
      warnings,
    };
  }

  // Mức bắt buộc = 2/3 suất theo pháp luật.
  // Khi không có di chúc/ pháp luật áp dụng hoàn toàn thì Đ.644 không phát sinh.
  if (legalShareUnit <= 0) {
    // Fallback khi peek legalSuccession không tính được suất — xấp xỉ bằng số người thuộc diện Đ.644.
    const allHeirsCount = forced.length;
    legalShareUnit = allHeirsCount > 0 ? netEstateForDivision / allHeirsCount : 0;
    legalHeirCount = allHeirsCount;
  }
  const minShare = (2 / 3) * legalShareUnit;

  const adjustments: Array<{ name: string; before: number; topUp: number; after: number }> = [];
  const updated = existing.map((d) => ({ ...d, shares: [...d.shares] }));

  let totalTopUp = 0;
  for (const person of forced) {
    const dist = updated.find((d) => d.beneficiaryName === person.name);
    const current = dist?.totalValue ?? 0;
    if (current < minShare) {
      const topUp = minShare - current;
      totalTopUp += topUp;
      adjustments.push({ name: person.name, before: current, topUp, after: current + topUp });
      const share: ShareAllocation = {
        source: 'forced_heir',
        value: topUp,
        explanation: `Bù theo Đ.644 — người thừa kế không phụ thuộc nội dung di chúc phải được hưởng ít nhất 2/3 suất thừa kế theo pháp luật (${minShare.toLocaleString('vi-VN')} VND).`,
        citations: citeMany('Đ.644'),
      };
      if (dist) {
        dist.shares.push(share);
        dist.totalValue += topUp;
      } else {
        updated.push({
          beneficiaryName: person.name,
          relationship: 'Người thừa kế bắt buộc (Đ.644)',
          shares: [share],
          totalValue: topUp,
          percentage: 0,
        });
      }
    }
  }

  // Cắt bù: phần top-up chỉ lấy từ những người hưởng theo di chúc
  // mà KHÔNG thuộc diện Đ.644. Không cắt phần di chúc của chính forced heir
  // (vì sẽ tạo vòng lặp circular — cắt rồi lại bù lại dưới min).
  // Không cắt từ phần được chia theo pháp luật.
  const forcedNames = new Set(forced.map((p) => p.name));
  let willTotal = 0;
  let ratio = 0;
  const deductions: Array<{ name: string; willShare: number; deducted: number; remaining: number }> = [];
  if (totalTopUp > 0) {
    const willReceivers = updated.filter(
      (d) =>
        !forcedNames.has(d.beneficiaryName) &&
        d.shares.some((s) => s.source === 'will' || s.source === 'bequest'),
    );
    willTotal = willReceivers.reduce(
      (s, d) =>
        s +
        d.shares
          .filter((sh) => sh.source === 'will' || sh.source === 'bequest')
          .reduce((x, sh) => x + sh.value, 0),
      0,
    );
    if (willTotal < totalTopUp) {
      warnings.push({
        severity: 'warning',
        message: `Phần bù bắt buộc theo Đ.644 (${totalTopUp.toLocaleString('vi-VN')} VND) lớn hơn tổng phần di chúc của người KHÔNG thuộc Đ.644 (${willTotal.toLocaleString('vi-VN')} VND) — cần xem xét lại toàn bộ phân chia, có thể phải điều chỉnh cả phần pháp luật.`,
        citations: citeMany('Đ.644'),
      });
    } else {
      ratio = totalTopUp / willTotal;
      for (const d of willReceivers) {
        let willShareBefore = 0;
        let deducted = 0;
        for (const s of d.shares) {
          if (s.source === 'will' || s.source === 'bequest') {
            willShareBefore += s.value;
            const cut = s.value * ratio;
            s.value -= cut;
            deducted += cut;
            d.totalValue -= cut;
          }
        }
        deductions.push({
          name: d.beneficiaryName,
          willShare: willShareBefore,
          deducted,
          remaining: willShareBefore - deducted,
        });
      }
    }
  }

  // Build calc blocks for UI
  const calcBlocks: CalcBlock[] = [];

  calcBlocks.push({
    heading: 'Cơ sở tính suất pháp luật',
    lines: [
      { label: 'Di sản chia (nền tính Đ.644)', value: formatVND(netEstateForDivision) },
      {
        label: 'Số người thừa kế theo pháp luật (hàng 1)',
        value: legalHeirCount.toString(),
        note: 'Suất PL chia đều cho toàn bộ người thừa kế theo PL, KHÔNG phải chỉ người thuộc Đ.644.',
      },
      {
        label: 'Suất pháp luật (1 suất)',
        expr:
          legalHeirCount > 0
            ? `${formatVND(netEstateForDivision)} ÷ ${legalHeirCount}`
            : undefined,
        value: formatVND(legalShareUnit),
      },
      {
        label: 'Mức 2/3 suất — tối thiểu mỗi người',
        expr: `2/3 × ${formatVND(legalShareUnit)}`,
        value: formatVND(minShare),
        emphasis: true,
      },
    ],
  });

  calcBlocks.push({
    heading: 'Người thuộc diện Đ.644',
    lines: [
      {
        label: 'Danh sách',
        expr: forced.map((p) => p.name).join(' + '),
        value: `${forced.length} người`,
        note: 'Gồm: vợ/chồng, cha/mẹ, con chưa thành niên, con thành niên không có khả năng lao động.',
      },
    ],
  });

  if (adjustments.length > 0) {
    calcBlocks.push({
      heading: 'Phần bù cho từng người',
      lines: [
        ...adjustments.map((a) => ({
          label: a.name,
          expr: `${formatVND(minShare)} − ${formatVND(a.before)}`,
          value: `+${formatVND(a.topUp)}`,
          note: `Tổng sau bù: ${formatVND(a.after)}`,
        })),
        {
          label: 'Tổng phần phải bù',
          value: formatVND(totalTopUp),
          emphasis: true,
        },
      ],
    });
  }

  if (totalTopUp > 0 && willTotal >= totalTopUp && deductions.length > 0) {
    calcBlocks.push({
      heading: 'Trừ tỷ lệ từ phần di chúc',
      lines: [
        {
          label: 'Tổng phần di chúc của người KHÔNG thuộc Đ.644',
          value: formatVND(willTotal),
          note: 'Forced heirs được loại khỏi pool trừ — phần di chúc của họ được giữ nguyên.',
        },
        {
          label: 'Tỷ lệ trừ',
          expr: `${formatVND(totalTopUp)} ÷ ${formatVND(willTotal)}`,
          value: ratio.toFixed(4),
          emphasis: true,
        },
        ...deductions.map((d) => ({
          label: d.name,
          expr: `${formatVND(d.willShare)} × ${ratio.toFixed(4)}`,
          value: `−${formatVND(d.deducted)}`,
          note: `Còn: ${formatVND(d.remaining)}`,
        })),
      ],
    });
  }

  return {
    distributions: updated,
    adjustments: adjustments.map((a) => ({ name: a.name, topUp: a.topUp })),
    step: {
      stage: 'forced-heirs',
      title: 'Áp dụng Đ.644 — người thừa kế không phụ thuộc di chúc',
      explanation:
        adjustments.length > 0
          ? `Bù ${adjustments.length} người thuộc diện Đ.644 tổng cộng ${totalTopUp.toLocaleString('vi-VN')} VND. Mức tối thiểu 2/3 suất = ${minShare.toLocaleString('vi-VN')} VND/người. Phần bù được trừ tỷ lệ từ các người hưởng theo di chúc.`
          : 'Có người thuộc diện Đ.644 nhưng phần được hưởng đã đạt hoặc vượt mức 2/3 suất — không cần bù.',
      citations: citeMany('Đ.644', 'Đ.651'),
      calcBlocks,
      data: { forcedHeirs: forced.map((p) => p.name), minShare, adjustments },
    },
    warnings,
  };
}
