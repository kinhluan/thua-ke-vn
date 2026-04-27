/**
 * Form types — thân thiện với react-hook-form, sau đó chuyển sang Case.
 *
 * Lý do tách: form có string cho số (vì input là string), có field optional
 * mà Case không có (vì luật sư không phải nhập đầy đủ), và có cấu trúc hơi
 * khác để dễ thao tác trong form.
 */

export interface PersonForm {
  id: string;
  name: string;
  deceased: boolean;
  dateOfDeath?: string;
  isMinor: boolean;
  isDependent: boolean;
  disqualified: boolean;
  renounced: boolean;
}

export interface ChildForm extends PersonForm {
  grandchildren: ChildForm[]; // đệ quy cho thế vị
}

export interface SpouseForm {
  hasSpouse: boolean;
  name: string;
  isLegallyMarried: boolean;
  status: 'current' | 'property_divided' | 'pending_divorce' | 'remarried_after_death';
  disqualified: boolean;
  renounced: boolean;
}

export interface AssetForm {
  id: string;
  description: string;
  value: string; // dùng string rồi parse
  type: 'real_estate' | 'movable' | 'cash' | 'bank_account' | 'security' | 'other';
  isCommonMarital: boolean;
}

export interface ObligationForm {
  id: string;
  description: string;
  amount: string;
  category:
    | 'funeral'
    | 'unpaid_alimony'
    | 'estate_preservation'
    | 'dependent_allowance'
    | 'unpaid_wages'
    | 'damages'
    | 'state_taxes'
    | 'other_debts'
    | 'fines'
    | 'other';
}

export interface WillProvisionForm {
  beneficiaryRef: string; // id hoặc 'external:<name>'
  allocationKind: 'specific_asset' | 'percentage' | 'fixed_amount';
  specificAssetIds: string[];
  percent: string;
  fixedAmount: string;
}

export interface BequestForm {
  recipientName: string;
  description: string;
  value: string;
}

export interface WillForm {
  hasWill: boolean;
  dateCreated: string;
  form: 'written_notarized' | 'written_witnessed' | 'written_without_witness' | 'oral';
  testatorCapacity: 'sound_mind' | 'uncertain' | 'lacked_capacity';
  duress: boolean;
  provisions: WillProvisionForm[];
  bequests: BequestForm[];
  hasWorship: boolean;
  worshipDescription: string;
  worshipValue: string;
}

export interface CaseForm {
  deceased: {
    name: string;
    dateOfDeath: string;
  };
  spouse: SpouseForm;
  children: ChildForm[];
  parents: PersonForm[];
  siblings: PersonForm[];
  grandparents: PersonForm[];
  greatGrandparents: PersonForm[];
  uncleAunts: PersonForm[];
  assets: AssetForm[];
  obligations: ObligationForm[];
  will: WillForm;
}

export const emptyPerson = (): PersonForm => ({
  id: crypto.randomUUID(),
  name: '',
  deceased: false,
  isMinor: false,
  isDependent: false,
  disqualified: false,
  renounced: false,
});

export const emptyChild = (): ChildForm => ({
  ...emptyPerson(),
  grandchildren: [],
});

export const emptyAsset = (): AssetForm => ({
  id: crypto.randomUUID(),
  description: '',
  value: '',
  type: 'cash',
  isCommonMarital: false,
});

export const emptyObligation = (): ObligationForm => ({
  id: crypto.randomUUID(),
  description: '',
  amount: '',
  category: 'other_debts',
});

export const emptyProvision = (): WillProvisionForm => ({
  beneficiaryRef: '',
  allocationKind: 'percentage',
  specificAssetIds: [],
  percent: '',
  fixedAmount: '',
});

export const emptyBequest = (): BequestForm => ({
  recipientName: '',
  description: '',
  value: '',
});

export const defaultCase: CaseForm = {
  deceased: { name: '', dateOfDeath: '' },
  spouse: {
    hasSpouse: false,
    name: '',
    isLegallyMarried: true,
    status: 'current',
    disqualified: false,
    renounced: false,
  },
  children: [],
  parents: [],
  siblings: [],
  grandparents: [],
  greatGrandparents: [],
  uncleAunts: [],
  assets: [],
  obligations: [],
  will: {
    hasWill: false,
    dateCreated: '',
    form: 'written_notarized',
    testatorCapacity: 'sound_mind',
    duress: false,
    provisions: [],
    bequests: [],
    hasWorship: false,
    worshipDescription: '',
    worshipValue: '',
  },
};
