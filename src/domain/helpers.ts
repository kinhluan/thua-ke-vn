/**
 * Hàm trợ giúp dùng chung cho các stage của pipeline.
 */

import type { DescendantNode, Family, Person } from './types';

/** Lật DescendantNode tree thành danh sách các node "active" để thừa kế. */
export function activeHeirsFromTree(nodes: DescendantNode[]): Person[] {
  const active: Person[] = [];
  for (const node of nodes) {
    const alive = !node.person.dateOfDeath;
    if (alive && !node.person.disqualified && !node.person.renounced) {
      active.push(node.person);
    }
  }
  return active;
}

/**
 * Tính danh sách người thế vị cho một node đã mất (Đ.652).
 * Trả về các hậu duệ còn sống đủ điều kiện thay vị trí node đã mất.
 * Hỗ trợ thế vị nhiều cấp: con → cháu → chắt.
 */
export function findSubstitutes(node: DescendantNode): Person[] {
  if (!node.descendants || node.descendants.length === 0) return [];
  const result: Person[] = [];
  for (const child of node.descendants) {
    const alive = !child.person.dateOfDeath;
    if (alive && !child.person.disqualified && !child.person.renounced) {
      result.push(child.person);
    } else if (child.person.dateOfDeath) {
      // Cháu cũng đã mất → chắt thế vị tiếp
      result.push(...findSubstitutes(child));
    }
  }
  return result;
}

/** Kiểm tra vợ/chồng có quyền thừa kế hay không theo Đ.655. */
export function spouseEntitled(family: Family): boolean {
  if (!family.spouse) return false;
  if (!family.spouse.isLegallyMarried) return false;
  if (family.spouse.disqualified || family.spouse.renounced) return false;
  // Cả 3 trường hợp Đ.655 đều được hưởng → chỉ cần check luật hôn nhân cơ bản
  return true;
}

/** Tập hợp tất cả người ở hàng thừa kế thứ 1 (Đ.651 K1a), có thế vị. */
export function collectFirstRank(family: Family): Person[] {
  const heirs: Person[] = [];
  if (spouseEntitled(family)) heirs.push(family.spouse!);
  // Cha mẹ
  for (const p of family.parents) {
    if (!p.dateOfDeath && !p.disqualified && !p.renounced) heirs.push(p);
  }
  // Con (kèm thế vị)
  for (const childNode of family.children) {
    const alive = !childNode.person.dateOfDeath;
    if (alive && !childNode.person.disqualified && !childNode.person.renounced) {
      heirs.push(childNode.person);
    } else if (childNode.person.dateOfDeath) {
      heirs.push(...findSubstitutes(childNode));
    }
    // Nếu bị truất quyền/từ chối thì cháu KHÔNG được thế vị
    // (hướng dẫn tư pháp: thế vị chỉ khi chết trước/cùng thời điểm)
  }
  return heirs;
}

/** Hàng thừa kế thứ 2 (Đ.651 K1b). */
export function collectSecondRank(family: Family): Person[] {
  const heirs: Person[] = [];
  for (const p of [...family.grandparents, ...family.siblings]) {
    if (!p.dateOfDeath && !p.disqualified && !p.renounced) heirs.push(p);
  }
  return heirs;
}

/** Hàng thừa kế thứ 3 (Đ.651 K1c). */
export function collectThirdRank(family: Family): Person[] {
  const heirs: Person[] = [];
  for (const p of [...family.greatGrandparents, ...family.uncleAunts]) {
    if (!p.dateOfDeath && !p.disqualified && !p.renounced) heirs.push(p);
  }
  return heirs;
}

/** Làm tròn VND (không dùng dấu thập phân cho tiền Việt). */
export function roundVND(value: number): number {
  return Math.round(value);
}

/** Định dạng số VND để hiển thị. */
export function formatVND(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Gọi `fn` cho từng người trong `people`, trả về kết quả gộp. */
export function perPerson<T>(people: Person[], fn: (p: Person) => T): T[] {
  return people.map(fn);
}
