/**
 * Ánh xạ CaseForm (UI) → Case (domain).
 */

import type {
  Asset,
  Case,
  DescendantNode,
  Family,
  Obligation,
  Person,
  PersonId,
  Spouse,
  Will,
  WillProvision,
} from '../domain/types';
import type { CaseForm, ChildForm, PersonForm } from './formTypes';

const num = (s: string): number => {
  const n = parseFloat(s.replace(/[,\s]/g, ''));
  return isNaN(n) ? 0 : n;
};

const toPerson = (p: PersonForm): Person => ({
  id: p.id,
  name: p.name,
  dateOfDeath: p.deceased ? p.dateOfDeath : undefined,
  isMinor: p.isMinor || undefined,
  isDependent: p.isDependent || undefined,
  disqualified: p.disqualified || undefined,
  renounced: p.renounced || undefined,
});

const toChildNode = (c: ChildForm): DescendantNode => ({
  person: toPerson(c),
  descendants: c.grandchildren.length > 0 ? c.grandchildren.map(toChildNode) : undefined,
});

export function formToCase(form: CaseForm): Case {
  const spouse: Spouse | null = form.spouse.hasSpouse
    ? {
        id: 'spouse',
        name: form.spouse.name,
        isLegallyMarried: form.spouse.isLegallyMarried,
        status: form.spouse.status,
        disqualified: form.spouse.disqualified || undefined,
        renounced: form.spouse.renounced || undefined,
      }
    : null;

  const family: Family = {
    spouse,
    children: form.children.map(toChildNode),
    parents: form.parents.map(toPerson),
    siblings: form.siblings.map(toPerson),
    grandparents: form.grandparents.map(toPerson),
    greatGrandparents: form.greatGrandparents.map(toPerson),
    uncleAunts: form.uncleAunts.map(toPerson),
  };

  const assets: Asset[] = form.assets.map((a) => ({
    id: a.id,
    description: a.description,
    value: num(a.value),
    type: a.type,
    isCommonMarital: a.isCommonMarital || undefined,
  }));

  const obligations: Obligation[] = form.obligations.map((o) => ({
    id: o.id,
    description: o.description,
    amount: num(o.amount),
    category: o.category,
  }));

  let will: Will | undefined;
  if (form.will.hasWill) {
    const provisions: WillProvision[] = form.will.provisions.map((p) => {
      const beneficiaryId: PersonId | 'external' = p.beneficiaryRef.startsWith('external:')
        ? 'external'
        : p.beneficiaryRef;
      const beneficiaryName = p.beneficiaryRef.startsWith('external:')
        ? p.beneficiaryRef.slice('external:'.length)
        : undefined;

      let allocation: WillProvision['allocation'];
      switch (p.allocationKind) {
        case 'specific_asset':
          allocation = { kind: 'specific_asset', assetIds: p.specificAssetIds };
          break;
        case 'percentage':
          allocation = { kind: 'percentage', percent: num(p.percent) };
          break;
        case 'fixed_amount':
          allocation = { kind: 'fixed_amount', amount: num(p.fixedAmount) };
          break;
      }

      return { beneficiaryId, beneficiaryName, allocation };
    });

    will = {
      dateCreated: form.will.dateCreated,
      form: form.will.form,
      testatorCapacity: form.will.testatorCapacity,
      duress: form.will.duress,
      provisions,
      bequests: form.will.bequests.map((b) => ({
        recipientName: b.recipientName,
        description: b.description,
        value: num(b.value),
      })),
      ancestralWorship: form.will.hasWorship
        ? {
            description: form.will.worshipDescription,
            value: num(form.will.worshipValue),
          }
        : undefined,
    };
  }

  return {
    deceased: {
      id: 'deceased',
      name: form.deceased.name,
      dateOfDeath: form.deceased.dateOfDeath,
    },
    family,
    assets,
    obligations,
    will,
  };
}
