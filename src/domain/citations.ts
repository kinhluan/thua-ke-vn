/**
 * Trích dẫn các điều khoản Bộ luật Dân sự 2015 — Phần thứ tư (Thừa kế).
 *
 * Nội dung được biên soạn từ Luật số 91/2015/QH13, Chương XXI–XXIV.
 * Text rút gọn/tổng hợp để hiển thị trong UI; người dùng nên tham chiếu
 * văn bản chính thức khi sử dụng trong hoạt động nghiệp vụ.
 */

import type { Citation } from './types';

type CitationEntry = Omit<Citation, 'code'>;

const ARTICLES: Record<string, CitationEntry> = {
  // ══════════════════════════════════════════════════
  // Chương XXI — Quy định chung
  // ══════════════════════════════════════════════════

  'Đ.609': {
    title: 'Quyền thừa kế',
    text: 'Cá nhân có quyền lập di chúc để định đoạt tài sản của mình; để lại tài sản của mình cho người thừa kế theo pháp luật; hưởng di sản theo di chúc hoặc theo pháp luật. Người thừa kế không là cá nhân có quyền hưởng di sản theo di chúc.',
  },

  'Đ.611': {
    title: 'Thời điểm, địa điểm mở thừa kế',
    text: '1. Thời điểm mở thừa kế là thời điểm người có tài sản chết. Trường hợp Tòa án tuyên bố một người là đã chết thì thời điểm mở thừa kế là ngày được xác định tại khoản 2 Điều 71 của Bộ luật này. 2. Địa điểm mở thừa kế là nơi cư trú cuối cùng của người để lại di sản; nếu không xác định được thì địa điểm mở thừa kế là nơi có toàn bộ di sản hoặc nơi có phần lớn di sản.',
  },

  'Đ.612': {
    title: 'Di sản',
    text: 'Di sản bao gồm tài sản riêng của người chết, phần tài sản của người chết trong tài sản chung với người khác.',
  },

  'Đ.613': {
    title: 'Người thừa kế',
    text: 'Người thừa kế là cá nhân phải là người còn sống vào thời điểm mở thừa kế hoặc sinh ra và còn sống sau thời điểm mở thừa kế nhưng đã thành thai trước khi người để lại di sản chết. Trường hợp người thừa kế theo di chúc không là cá nhân thì phải tồn tại vào thời điểm mở thừa kế.',
  },

  'Đ.615': {
    title: 'Thực hiện nghĩa vụ tài sản do người chết để lại',
    text: '1. Những người hưởng thừa kế có trách nhiệm thực hiện nghĩa vụ tài sản trong phạm vi di sản do người chết để lại, trừ trường hợp có thỏa thuận khác. 2. Trường hợp di sản chưa được chia thì nghĩa vụ tài sản do người chết để lại được người quản lý di sản thực hiện theo thỏa thuận. 3. Trường hợp di sản đã được chia thì mỗi người thừa kế thực hiện nghĩa vụ tương ứng nhưng không vượt quá phần tài sản mình đã nhận, trừ trường hợp có thỏa thuận khác.',
  },

  'Đ.620': {
    title: 'Từ chối nhận di sản',
    text: '1. Người thừa kế có quyền từ chối nhận di sản, trừ trường hợp việc từ chối nhằm trốn tránh việc thực hiện nghĩa vụ tài sản của mình đối với người khác. 2. Việc từ chối nhận di sản phải được lập thành văn bản và gửi đến người quản lý di sản, những người thừa kế khác, người được giao nhiệm vụ phân chia di sản. 3. Việc từ chối nhận di sản phải được thể hiện trước thời điểm phân chia di sản.',
  },

  'Đ.621': {
    title: 'Người không được quyền hưởng di sản',
    text: '1. Những người sau đây không được quyền hưởng di sản: a) Người bị kết án về hành vi cố ý xâm phạm tính mạng, sức khỏe hoặc hành vi ngược đãi nghiêm trọng, hành hạ người để lại di sản, xâm phạm nghiêm trọng danh dự, nhân phẩm của người đó; b) Người vi phạm nghiêm trọng nghĩa vụ nuôi dưỡng người để lại di sản; c) Người bị kết án về hành vi cố ý xâm phạm tính mạng người thừa kế khác nhằm hưởng một phần hoặc toàn bộ phần di sản mà người thừa kế đó có quyền hưởng; d) Người có hành vi lừa dối, cưỡng ép hoặc ngăn cản người để lại di sản trong việc lập di chúc; giả mạo di chúc, sửa chữa di chúc, hủy di chúc, che giấu di chúc nhằm hưởng một phần hoặc toàn bộ di sản trái với ý chí của người để lại di sản. 2. Những người quy định tại khoản 1 Điều này vẫn được hưởng di sản, nếu người để lại di sản đã biết hành vi của những người đó, nhưng vẫn cho họ hưởng di sản theo di chúc.',
  },

  'Đ.622': {
    title: 'Tài sản không có người nhận thừa kế',
    text: 'Trường hợp không có người thừa kế theo di chúc, theo pháp luật hoặc có nhưng không được quyền hưởng di sản, từ chối nhận di sản thì tài sản còn lại sau khi đã thực hiện nghĩa vụ về tài sản mà không có người nhận thừa kế thuộc về Nhà nước.',
  },

  'Đ.623': {
    title: 'Thời hiệu thừa kế',
    text: '1. Thời hiệu để người thừa kế yêu cầu chia di sản là 30 năm đối với bất động sản, 10 năm đối với động sản, kể từ thời điểm mở thừa kế. Hết thời hạn này thì di sản thuộc về người thừa kế đang quản lý di sản đó. 2. Thời hiệu để người thừa kế yêu cầu xác nhận quyền thừa kế của mình hoặc bác bỏ quyền thừa kế của người khác là 10 năm, kể từ thời điểm mở thừa kế. 3. Thời hiệu yêu cầu người thừa kế thực hiện nghĩa vụ về tài sản của người chết để lại là 03 năm, kể từ thời điểm mở thừa kế.',
  },

  // ══════════════════════════════════════════════════
  // Chương XXII — Thừa kế theo di chúc
  // ══════════════════════════════════════════════════

  'Đ.625': {
    title: 'Người lập di chúc',
    text: '1. Người thành niên có đủ điều kiện theo điểm a khoản 1 Điều 630 của Bộ luật này có quyền lập di chúc để định đoạt tài sản của mình. 2. Người từ đủ mười lăm tuổi đến chưa đủ mười tám tuổi được lập di chúc, nếu được cha, mẹ hoặc người giám hộ đồng ý về việc lập di chúc.',
  },

  'Đ.627': {
    title: 'Hình thức của di chúc',
    text: 'Di chúc phải được lập thành văn bản; nếu không thể lập được di chúc bằng văn bản thì có thể di chúc miệng.',
  },

  'Đ.629': {
    title: 'Di chúc miệng',
    text: '1. Trường hợp tính mạng một người bị cái chết đe dọa và không thể lập di chúc bằng văn bản thì có thể lập di chúc miệng. 2. Sau 03 tháng, kể từ thời điểm di chúc miệng mà người lập di chúc còn sống, minh mẫn, sáng suốt thì di chúc miệng mặc nhiên bị hủy bỏ.',
  },

  'Đ.630': {
    title: 'Di chúc hợp pháp',
    text: '1. Di chúc hợp pháp phải có đủ các điều kiện sau đây: a) Người lập di chúc minh mẫn, sáng suốt trong khi lập di chúc; không bị lừa dối, đe dọa, cưỡng ép; b) Nội dung của di chúc không vi phạm điều cấm của luật, không trái đạo đức xã hội; hình thức di chúc không trái quy định của luật. 5. Di chúc miệng được coi là hợp pháp nếu người di chúc miệng thể hiện ý chí cuối cùng của mình trước mặt ít nhất hai người làm chứng và ngay sau khi người di chúc miệng thể hiện ý chí cuối cùng, người làm chứng ghi chép lại, cùng ký tên hoặc điểm chỉ. Trong thời hạn 05 ngày làm việc, kể từ ngày người di chúc miệng thể hiện ý chí cuối cùng thì di chúc phải được công chứng viên hoặc cơ quan có thẩm quyền chứng thực xác nhận chữ ký hoặc điểm chỉ của người làm chứng.',
  },

  'Đ.643': {
    title: 'Hiệu lực của di chúc',
    text: '1. Di chúc có hiệu lực từ thời điểm mở thừa kế. 2. Di chúc không có hiệu lực toàn bộ hoặc một phần trong trường hợp sau đây: a) Người thừa kế theo di chúc chết trước hoặc chết cùng thời điểm với người lập di chúc; b) Cơ quan, tổ chức được chỉ định là người thừa kế không còn tồn tại vào thời điểm mở thừa kế. 3. Di chúc không có hiệu lực, nếu di sản để lại cho người thừa kế không còn vào thời điểm mở thừa kế; nếu di sản để lại cho người thừa kế chỉ còn một phần thì phần di chúc về phần di sản còn lại vẫn có hiệu lực.',
  },

  'Đ.644': {
    title: 'Người thừa kế không phụ thuộc vào nội dung của di chúc',
    text: '1. Những người sau đây vẫn được hưởng phần di sản bằng hai phần ba suất của một người thừa kế theo pháp luật nếu di sản được chia theo pháp luật, trong trường hợp họ không được người lập di chúc cho hưởng di sản hoặc chỉ cho hưởng phần di sản ít hơn hai phần ba suất đó: a) Con chưa thành niên, cha, mẹ, vợ, chồng; b) Con thành niên mà không có khả năng lao động. 2. Quy định tại khoản 1 Điều này không áp dụng đối với người từ chối nhận di sản theo quy định tại Điều 620 hoặc họ là những người không có quyền hưởng di sản theo quy định tại khoản 1 Điều 621 của Bộ luật này.',
  },

  'Đ.645': {
    title: 'Di sản dùng vào việc thờ cúng',
    text: '1. Trường hợp người lập di chúc để lại một phần di sản dùng vào việc thờ cúng thì phần di sản đó không được chia thừa kế và được giao cho người đã được chỉ định trong di chúc quản lý để thực hiện việc thờ cúng; nếu người được chỉ định không thực hiện đúng di chúc hoặc không theo thỏa thuận của những người thừa kế thì những người thừa kế có quyền giao phần di sản dùng vào việc thờ cúng cho người khác quản lý để thờ cúng. 3. Trường hợp toàn bộ di sản của người chết không đủ để thanh toán nghĩa vụ tài sản của người đó thì không được dành một phần di sản dùng vào việc thờ cúng.',
  },

  'Đ.646': {
    title: 'Di tặng',
    text: '1. Di tặng là việc người lập di chúc dành một phần di sản để tặng cho người khác. Việc di tặng phải được ghi rõ trong di chúc. 2. Người được di tặng là cá nhân phải còn sống vào thời điểm mở thừa kế hoặc sinh ra và còn sống sau thời điểm mở thừa kế nhưng đã thành thai trước khi người để lại di sản chết. 3. Người được di tặng không phải thực hiện nghĩa vụ tài sản đối với phần được di tặng, trừ trường hợp toàn bộ di sản không đủ để thanh toán nghĩa vụ tài sản của người lập di chúc thì phần di tặng cũng được dùng để thực hiện phần nghĩa vụ còn lại của người này.',
  },

  // ══════════════════════════════════════════════════
  // Chương XXIII — Thừa kế theo pháp luật
  // ══════════════════════════════════════════════════

  'Đ.649': {
    title: 'Thừa kế theo pháp luật',
    text: 'Thừa kế theo pháp luật là thừa kế theo hàng thừa kế, điều kiện và trình tự thừa kế do pháp luật quy định.',
  },

  'Đ.650': {
    title: 'Những trường hợp thừa kế theo pháp luật',
    text: '1. Thừa kế theo pháp luật được áp dụng trong trường hợp sau đây: a) Không có di chúc; b) Di chúc không hợp pháp; c) Những người thừa kế theo di chúc chết trước hoặc chết cùng thời điểm với người lập di chúc; cơ quan, tổ chức được hưởng thừa kế theo di chúc không còn tồn tại vào thời điểm mở thừa kế; d) Những người được chỉ định làm người thừa kế theo di chúc mà không có quyền hưởng di sản hoặc từ chối nhận di sản. 2. Thừa kế theo pháp luật cũng được áp dụng đối với các phần di sản sau đây: a) Phần di sản không được định đoạt trong di chúc; b) Phần di sản có liên quan đến phần của di chúc không có hiệu lực pháp luật; c) Phần di sản có liên quan đến người được thừa kế theo di chúc nhưng họ không có quyền hưởng di sản, từ chối nhận di sản, chết trước hoặc chết cùng thời điểm với người lập di chúc; liên quan đến cơ quan, tổ chức được hưởng di sản theo di chúc, nhưng không còn tồn tại vào thời điểm mở thừa kế.',
  },

  'Đ.651': {
    title: 'Người thừa kế theo pháp luật',
    text: '1. Những người thừa kế theo pháp luật được quy định theo thứ tự sau đây: a) Hàng thừa kế thứ nhất gồm: vợ, chồng, cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi, con đẻ, con nuôi của người chết; b) Hàng thừa kế thứ hai gồm: ông nội, bà nội, ông ngoại, bà ngoại, anh ruột, chị ruột, em ruột của người chết; cháu ruột của người chết mà người chết là ông nội, bà nội, ông ngoại, bà ngoại; c) Hàng thừa kế thứ ba gồm: cụ nội, cụ ngoại của người chết; bác ruột, chú ruột, cậu ruột, cô ruột, dì ruột của người chết; cháu ruột của người chết mà người chết là bác ruột, chú ruột, cậu ruột, cô ruột, dì ruột; chắt ruột của người chết mà người chết là cụ nội, cụ ngoại. 2. Những người thừa kế cùng hàng được hưởng phần di sản bằng nhau. 3. Những người ở hàng thừa kế sau chỉ được hưởng thừa kế, nếu không còn ai ở hàng thừa kế trước do đã chết, không có quyền hưởng di sản, bị truất quyền hưởng di sản hoặc từ chối nhận di sản.',
  },

  'Đ.652': {
    title: 'Thừa kế thế vị',
    text: 'Trường hợp con của người để lại di sản chết trước hoặc cùng một thời điểm với người để lại di sản thì cháu được hưởng phần di sản mà cha hoặc mẹ của cháu được hưởng nếu còn sống; nếu cháu cũng chết trước hoặc cùng một thời điểm với người để lại di sản thì chắt được hưởng phần di sản mà cha hoặc mẹ của chắt được hưởng nếu còn sống.',
  },

  'Đ.653': {
    title: 'Quan hệ thừa kế giữa con nuôi và cha nuôi, mẹ nuôi và cha đẻ, mẹ đẻ',
    text: 'Con nuôi và cha nuôi, mẹ nuôi được thừa kế di sản của nhau và còn được thừa kế di sản theo quy định tại Điều 651 và Điều 652 của Bộ luật này.',
  },

  'Đ.654': {
    title: 'Quan hệ thừa kế giữa con riêng và bố dượng, mẹ kế',
    text: 'Con riêng và bố dượng, mẹ kế nếu có quan hệ chăm sóc, nuôi dưỡng nhau như cha con, mẹ con thì được thừa kế di sản của nhau và còn được thừa kế di sản theo quy định tại Điều 652 và Điều 653 của Bộ luật này.',
  },

  'Đ.655': {
    title: 'Việc thừa kế trong trường hợp vợ, chồng đã chia tài sản chung; vợ, chồng đang xin ly hôn hoặc đã kết hôn với người khác',
    text: '1. Trường hợp vợ, chồng đã chia tài sản chung khi hôn nhân còn tồn tại mà sau đó một người chết thì người còn sống vẫn được thừa kế di sản. 2. Trường hợp vợ, chồng xin ly hôn mà chưa được hoặc đã được Tòa án cho ly hôn bằng bản án hoặc quyết định chưa có hiệu lực pháp luật, nếu một người chết thì người còn sống vẫn được thừa kế di sản. 3. Người đang là vợ hoặc chồng của một người tại thời điểm người đó chết thì dù sau đó đã kết hôn với người khác vẫn được thừa kế di sản.',
  },

  // ══════════════════════════════════════════════════
  // Chương XXIV — Thanh toán và phân chia di sản
  // ══════════════════════════════════════════════════

  'Đ.658': {
    title: 'Thứ tự ưu tiên thanh toán',
    text: 'Các nghĩa vụ tài sản và các khoản chi phí liên quan đến thừa kế được thanh toán theo thứ tự sau đây: 1. Chi phí hợp lý theo tập quán cho việc mai táng; 2. Tiền cấp dưỡng còn thiếu; 3. Chi phí cho việc bảo quản di sản; 4. Tiền trợ cấp cho người sống nương nhờ; 5. Tiền công lao động; 6. Tiền bồi thường thiệt hại; 7. Thuế và các khoản phải nộp khác vào ngân sách nhà nước; 8. Các khoản nợ khác đối với cá nhân, pháp nhân; 9. Tiền phạt; 10. Các khoản chi phí khác.',
  },

  'Đ.659': {
    title: 'Phân chia di sản theo di chúc',
    text: '1. Việc phân chia di sản được thực hiện theo ý chí của người để lại di chúc; nếu di chúc không xác định rõ phần của từng người thừa kế thì di sản được chia đều cho những người được chỉ định trong di chúc, trừ trường hợp có thỏa thuận khác. 2. Trường hợp di chúc xác định phân chia di sản theo hiện vật thì người thừa kế được nhận hiện vật kèm theo hoa lợi, lợi tức thu được từ hiện vật đó hoặc phải chịu phần giá trị của hiện vật bị giảm sút tính đến thời điểm phân chia di sản; nếu hiện vật bị tiêu hủy do lỗi của người khác thì người thừa kế có quyền yêu cầu bồi thường thiệt hại. 3. Trường hợp di chúc chỉ xác định phân chia di sản theo tỷ lệ đối với tổng giá trị khối di sản thì tỷ lệ này được tính trên giá trị khối di sản đang còn vào thời điểm phân chia di sản.',
  },

  'Đ.660': {
    title: 'Phân chia di sản theo pháp luật',
    text: '1. Khi phân chia di sản, nếu có người thừa kế cùng hàng đã thành thai nhưng chưa sinh ra thì phải dành lại một phần di sản bằng phần mà người thừa kế khác được hưởng để nếu người thừa kế đó còn sống khi sinh ra được hưởng; nếu chết trước khi sinh ra thì những người thừa kế khác được hưởng. 2. Những người thừa kế có quyền yêu cầu phân chia di sản bằng hiện vật; nếu không thể chia đều bằng hiện vật thì những người thừa kế có thể thỏa thuận về việc định giá hiện vật và thỏa thuận về người nhận hiện vật; nếu không thỏa thuận được thì hiện vật được bán để chia.',
  },
};

/** Lấy Citation đầy đủ từ mã điều (ví dụ: "Đ.651"). */
export function cite(code: string): Citation {
  const entry = ARTICLES[code];
  if (!entry) {
    return {
      code,
      title: '(Chưa có dữ liệu)',
      text: `Chưa có nội dung cho ${code} trong citations.ts.`,
    };
  }
  return { code, ...entry };
}

/** Lấy nhiều Citation một lúc. */
export function citeMany(...codes: string[]): Citation[] {
  return codes.map(cite);
}
