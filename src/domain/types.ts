/**
 * Kiểu dữ liệu cốt lõi cho công cụ tính thừa kế theo BLDS 2015.
 *
 * Căn cứ: Bộ luật Dân sự 2015, Phần thứ tư — Thừa kế (Điều 609–662).
 *
 * Nguyên tắc: data model cưỡng chế luật — cấu trúc kiểu phản ánh
 * trực tiếp các ràng buộc pháp lý (ví dụ: thế vị chỉ ở nhánh con).
 */

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// NGƯỜI
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type PersonId = string;

export interface Person {
  id: PersonId;
  name: string;
  dateOfBirth?: string; // ISO yyyy-mm-dd
  dateOfDeath?: string; // nếu đã mất — dùng tính thế vị (Đ.652)
  /** Chưa thành niên — thuộc nhóm Đ.644 (người thừa kế không phụ thuộc di chúc). */
  isMinor?: boolean;
  /** Không có khả năng lao động — Đ.644. */
  isDependent?: boolean;
  /** Đ.621 — không được quyền hưởng di sản. */
  disqualified?: boolean;
  /** Đ.620 — từ chối nhận di sản. */
  renounced?: boolean;
}

/**
 * Node hỗ trợ thừa kế thế vị (Đ.652):
 * con → cháu → chắt. Nếu `person` đã mất trước người để lại di sản,
 * `descendants` chứa các con của họ (có thể đệ quy một cấp nữa).
 *
 * Lưu ý: BLDS 2015 chỉ cho phép thế vị theo nhánh con. Không áp dụng
 * cho anh chị em ruột hay bác/chú/cậu/cô/dì. Vì vậy chỉ `children`
 * trong `Family` dùng cấu trúc này.
 */
export interface DescendantNode {
  person: Person;
  descendants?: DescendantNode[];
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// VỢ / CHỒNG
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * Đ.655 quy định các trường hợp đặc biệt về quan hệ vợ chồng
 * khi chia di sản.
 */
export type SpouseStatus =
  | 'current' // vợ/chồng hiện tại, quan hệ bình thường
  | 'property_divided' // Đ.655 K1 — đã chia tài sản chung khi hôn nhân còn tồn tại
  | 'pending_divorce' // Đ.655 K2 — đang xin ly hôn, chưa có bản án
  | 'remarried_after_death'; // Đ.655 K3 — đã kết hôn với người khác sau khi vợ/chồng chết

export interface Spouse extends Person {
  isLegallyMarried: boolean; // có đăng ký kết hôn hợp pháp
  status: SpouseStatus;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GIA ĐÌNH (theo hàng thừa kế — Đ.651)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface Family {
  /** Vợ/chồng hợp pháp. null nếu người để lại di sản độc thân/góa. */
  spouse: Spouse | null;

  // ── Hàng 1 (Đ.651 K1 điểm a) ──
  /** Con đẻ + con nuôi. Hỗ trợ thế vị qua DescendantNode. */
  children: DescendantNode[];
  /** Cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi. */
  parents: Person[];

  // ── Hàng 2 (Đ.651 K1 điểm b) ──
  /** Anh ruột, chị ruột, em ruột. Không thế vị (Đ.652 không áp dụng). */
  siblings: Person[];
  /** Ông nội, bà nội, ông ngoại, bà ngoại. */
  grandparents: Person[];

  // ── Hàng 3 (Đ.651 K1 điểm c) ──
  /** Cụ nội, cụ ngoại. */
  greatGrandparents: Person[];
  /** Bác ruột, chú ruột, cậu ruột, cô ruột, dì ruột. */
  uncleAunts: Person[];
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TÀI SẢN
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type AssetType =
  | 'real_estate' // bất động sản
  | 'movable' // động sản
  | 'cash' // tiền mặt
  | 'bank_account' // tài khoản ngân hàng
  | 'security' // chứng khoán
  | 'other';

export interface Asset {
  id: string;
  description: string;
  value: number; // VND
  type: AssetType;
  /**
   * Tài sản chung vợ chồng — nếu true, chỉ 1/2 giá trị được đưa vào
   * di sản (Đ.66 Luật HN&GĐ 2014 + Đ.33 Luật HN&GĐ 2014).
   */
  isCommonMarital?: boolean;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// NGHĨA VỤ TÀI SẢN (Đ.658)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * 9 loại nghĩa vụ theo thứ tự ưu tiên thanh toán từ di sản (Đ.658).
 * Số thứ tự tương ứng khoản trong điều luật.
 */
export type ObligationCategory =
  | 'funeral' // 1. Chi phí hợp lý theo tập quán cho việc mai táng
  | 'unpaid_alimony' // 2. Tiền cấp dưỡng còn thiếu
  | 'estate_preservation' // 3. Chi phí bảo quản di sản
  | 'dependent_allowance' // 4. Tiền trợ cấp cho người sống nương nhờ
  | 'unpaid_wages' // 5. Tiền công lao động
  | 'damages' // 6. Tiền bồi thường thiệt hại
  | 'state_taxes' // 7. Thuế và các khoản phải nộp vào NSNN
  | 'other_debts' // 8. Các khoản nợ khác đối với cá nhân, pháp nhân
  | 'fines' // 9. Tiền phạt
  | 'other'; // 10. Các khoản khác

export interface Obligation {
  id: string;
  description: string;
  amount: number; // VND
  category: ObligationCategory;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DI CHÚC
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/** Hình thức di chúc — Đ.627, 628, 629. */
export type WillForm =
  | 'written_notarized' // công chứng/chứng thực — Đ.635
  | 'written_witnessed' // có người làm chứng — Đ.634
  | 'written_without_witness' // không có người làm chứng — Đ.633
  | 'oral'; // di chúc miệng — Đ.629

/** Năng lực nhận thức người lập di chúc — Đ.625, 630 K1. */
export type TestatorCapacity = 'sound_mind' | 'uncertain' | 'lacked_capacity';

/** Cách phân bổ trong một điều khoản di chúc. */
export type WillAllocation =
  | { kind: 'specific_asset'; assetIds: string[] } // cho tài sản cụ thể
  | { kind: 'percentage'; percent: number } // theo % di sản
  | { kind: 'fixed_amount'; amount: number }; // số tiền cố định

export interface WillProvision {
  /** ID trong Family nếu là người thân; 'external' nếu người ngoài. */
  beneficiaryId: PersonId | 'external';
  /** Tên hiển thị (bắt buộc cho external, optional cho người thân). */
  beneficiaryName?: string;
  allocation: WillAllocation;
}

/** Di tặng — Đ.646. */
export interface Bequest {
  recipientName: string;
  description: string;
  value: number;
}

/** Di sản dùng vào việc thờ cúng — Đ.645. */
export interface AncestralWorshipPortion {
  description: string;
  value: number;
  /** Người được giao quản lý. */
  custodianName?: string;
}

export interface Will {
  dateCreated: string; // ISO date
  form: WillForm;
  testatorCapacity: TestatorCapacity;
  /** Đ.630 K1c — di chúc bị lập dưới sự đe dọa, cưỡng ép. */
  duress: boolean;
  /** Các điều khoản phân chia. */
  provisions: WillProvision[];
  /** Di tặng (Đ.646). */
  bequests?: Bequest[];
  /** Phần di sản dành cho thờ cúng (Đ.645). */
  ancestralWorship?: AncestralWorshipPortion;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CA THỪA KẾ (root)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface Case {
  deceased: Person & { dateOfDeath: string };
  family: Family;
  assets: Asset[];
  obligations: Obligation[];
  will?: Will;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// KẾT QUẢ & LẬP LUẬN
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/** Trích dẫn điều luật kèm nội dung đầy đủ (lấy từ citations.ts). */
export interface Citation {
  code: string; // ví dụ: "Đ.651"
  title: string; // ví dụ: "Người thừa kế theo pháp luật"
  text: string; // nội dung đầy đủ điều luật
}

/** Một bước trong chuỗi lập luận. */
export interface ReasoningStep {
  stage: string; // 'classify' | 'validate-will' | ...
  title: string; // "Xác định loại thừa kế"
  explanation: string; // lập luận bằng ngôn ngữ tự nhiên
  citations: Citation[];
  /**
   * Các khối "chi tiết tính toán" — tùy chọn. UI hiển thị dạng bảng
   * collapsible để làm rõ phép tính số học đằng sau explanation.
   */
  calcBlocks?: CalcBlock[];
  /** Dữ liệu trung gian thô khác (tùy chọn). */
  data?: unknown;
}

/**
 * Một dòng trong bảng chi tiết tính toán.
 *
 * Ví dụ:
 *   { label: 'Suất pháp luật', expr: '3.320.000.000 ÷ 3', value: '1.106.666.666 ₫' }
 */
export interface CalcLine {
  label: string;
  expr?: string;
  value: string;
  note?: string;
  emphasis?: boolean;
}

/** Một khối tính toán với tiêu đề nhóm và các dòng phép tính. */
export interface CalcBlock {
  heading?: string;
  lines: CalcLine[];
}

/** Nguồn gốc phần thừa kế — ảnh hưởng cách hiển thị. */
export type ShareSource =
  | 'will' // theo nội dung di chúc
  | 'forced_heir' // Đ.644 — không phụ thuộc di chúc
  | 'legal_succession' // theo hàng thừa kế — Đ.651
  | 'substitution' // thừa kế thế vị — Đ.652
  | 'bequest'; // di tặng — Đ.646

export interface ShareAllocation {
  source: ShareSource;
  value: number; // VND
  /** Mô tả tài sản cụ thể nếu có (null nếu chỉ là phần giá trị). */
  asset?: Asset;
  explanation: string;
  citations: Citation[];
}

export interface Distribution {
  beneficiaryName: string;
  /** Quan hệ với người để lại di sản (hiển thị). */
  relationship: string;
  shares: ShareAllocation[];
  totalValue: number;
  /** Tỷ lệ so với net estate (0..1). */
  percentage: number;
}

/** Cảnh báo cần người dùng lưu ý (không phải lỗi). */
export interface Warning {
  severity: 'info' | 'warning' | 'error';
  message: string;
  citations?: Citation[];
}

export interface Result {
  /** Loại thừa kế được áp dụng cho ca này. */
  successionType: 'by_will' | 'by_law' | 'mixed';
  /** Chuỗi lập luận từng bước — hiển thị cho sinh viên/luật sư. */
  reasoning: ReasoningStep[];
  /** Phân chia cuối cùng. */
  distribution: Distribution[];
  /** Cảnh báo về tình huống mơ hồ hoặc cần chú ý. */
  warnings: Warning[];
  totals: {
    grossEstate: number; // tổng giá trị di sản trước khi trừ
    deducted: number; // tổng nghĩa vụ & thờ cúng đã trừ
    netEstate: number; // di sản ròng dùng để phân chia
  };
}
