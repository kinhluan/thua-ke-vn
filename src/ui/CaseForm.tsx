/**
 * Form đơn trang nhập thông tin ca thừa kế.
 *
 * Dùng react-hook-form với useFieldArray cho các danh sách (con, cha mẹ,
 * tài sản, nghĩa vụ...). Cấu trúc nested (con → cháu) dùng component đệ quy.
 */

import { useMemo, useState } from 'react';
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
  type FieldArrayPath,
  type Path,
} from 'react-hook-form';
import {
  defaultCase,
  emptyAsset,
  emptyBequest,
  emptyChild,
  emptyObligation,
  emptyPerson,
  emptyProvision,
  type CaseForm as CaseFormType,
} from './formTypes';

type Props = {
  onSubmit: (form: CaseFormType) => void;
};

export function CaseForm({ onSubmit }: Props) {
  const methods = useForm<CaseFormType>({ defaultValues: defaultCase });
  const { handleSubmit, reset } = methods;

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="case-form">
        <DeceasedSection />
        <SpouseSection />
        <ChildrenSection />
        <SimplePersonList name="parents" title="Cha, mẹ (đẻ + nuôi)" hint="Hàng thừa kế thứ 1 (Đ.651 K1a)" />
        <SimplePersonList name="siblings" title="Anh, chị, em ruột" hint="Hàng thừa kế thứ 2 (Đ.651 K1b) — KHÔNG thế vị" />
        <SimplePersonList name="grandparents" title="Ông, bà (nội + ngoại)" hint="Hàng thừa kế thứ 2 (Đ.651 K1b)" />
        <SimplePersonList name="greatGrandparents" title="Cụ (nội + ngoại)" hint="Hàng thừa kế thứ 3 (Đ.651 K1c)" />
        <SimplePersonList name="uncleAunts" title="Bác, chú, cậu, cô, dì ruột" hint="Hàng thừa kế thứ 3 (Đ.651 K1c)" />
        <AssetsSection />
        <ObligationsSection />
        <WillSection />

        <div className="actions">
          <button type="submit" className="primary">
            Tính toán thừa kế
          </button>
          <button type="button" onClick={() => reset(defaultCase)}>
            Xóa toàn bộ
          </button>
        </div>
      </form>
    </FormProvider>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Sections
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function DeceasedSection() {
  const { register } = useFormContext<CaseFormType>();
  return (
    <section>
      <h2>Người để lại di sản</h2>
      <div className="row">
        <label>
          Họ và tên
          <input {...register('deceased.name')} placeholder="Nguyễn Văn A" />
        </label>
        <label>
          Ngày mất
          <input type="date" {...register('deceased.dateOfDeath')} />
        </label>
      </div>
    </section>
  );
}

function SpouseSection() {
  const { register, watch } = useFormContext<CaseFormType>();
  const has = watch('spouse.hasSpouse');
  return (
    <section>
      <h2>Vợ / chồng</h2>
      <label className="inline">
        <input type="checkbox" {...register('spouse.hasSpouse')} />
        Có vợ/chồng
      </label>
      {has && (
        <div className="subfields">
          <div className="row">
            <label>
              Tên
              <input {...register('spouse.name')} />
            </label>
            <label>
              Tình trạng (Đ.655)
              <select {...register('spouse.status')}>
                <option value="current">Hiện tại (bình thường)</option>
                <option value="property_divided">Đã chia tài sản chung (Đ.655 K1)</option>
                <option value="pending_divorce">Đang xin ly hôn (Đ.655 K2)</option>
                <option value="remarried_after_death">Đã kết hôn người khác sau khi vợ/chồng mất (Đ.655 K3)</option>
              </select>
            </label>
          </div>
          <div className="row">
            <label className="inline">
              <input type="checkbox" {...register('spouse.isLegallyMarried')} />
              Có đăng ký kết hôn hợp pháp
            </label>
            <label className="inline">
              <input type="checkbox" {...register('spouse.disqualified')} />
              Bị tước quyền hưởng (Đ.621)
            </label>
            <label className="inline">
              <input type="checkbox" {...register('spouse.renounced')} />
              Từ chối nhận (Đ.620)
            </label>
          </div>
        </div>
      )}
    </section>
  );
}

function ChildrenSection() {
  const { control } = useFormContext<CaseFormType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'children' });
  return (
    <section>
      <h2>Con (đẻ + nuôi)</h2>
      <p className="hint">Hàng thừa kế thứ 1 (Đ.651 K1a). Nếu con đã mất, có thể có cháu thế vị (Đ.652).</p>
      {fields.map((f, i) => (
        <ChildRow key={f.id} index={i} onRemove={() => remove(i)} />
      ))}
      <button type="button" onClick={() => append(emptyChild())}>
        + Thêm con
      </button>
    </section>
  );
}

function ChildRow({ index, onRemove }: { index: number; onRemove: () => void }) {
  const { register, watch, control } = useFormContext<CaseFormType>();
  const deceased = watch(`children.${index}.deceased`);
  const { fields: gc, append: appendGc, remove: removeGc } = useFieldArray({
    control,
    name: `children.${index}.grandchildren` as FieldArrayPath<CaseFormType>,
  });

  return (
    <div className="person-row">
      <div className="row">
        <label className="grow">
          Tên
          <input {...register(`children.${index}.name`)} />
        </label>
        <label className="inline">
          <input type="checkbox" {...register(`children.${index}.deceased`)} />
          Đã mất
        </label>
        {deceased && (
          <label>
            Ngày mất
            <input type="date" {...register(`children.${index}.dateOfDeath`)} />
          </label>
        )}
        <button type="button" onClick={onRemove} className="danger">
          ×
        </button>
      </div>
      <div className="row">
        <label className="inline">
          <input type="checkbox" {...register(`children.${index}.isMinor`)} />
          Chưa thành niên (Đ.644)
        </label>
        <label className="inline">
          <input type="checkbox" {...register(`children.${index}.isDependent`)} />
          Không có khả năng lao động (Đ.644)
        </label>
        <label className="inline">
          <input type="checkbox" {...register(`children.${index}.disqualified`)} />
          Bị tước quyền (Đ.621)
        </label>
        <label className="inline">
          <input type="checkbox" {...register(`children.${index}.renounced`)} />
          Từ chối (Đ.620)
        </label>
      </div>
      {deceased && (
        <div className="nested">
          <strong>Cháu (thế vị theo Đ.652)</strong>
          {gc.map((g, gi) => (
            <GrandchildRow key={g.id} path={`children.${index}.grandchildren.${gi}`} onRemove={() => removeGc(gi)} />
          ))}
          <button type="button" onClick={() => appendGc(emptyChild())}>
            + Thêm cháu
          </button>
        </div>
      )}
    </div>
  );
}

function GrandchildRow({ path, onRemove }: { path: string; onRemove: () => void }) {
  const { register, watch, control } = useFormContext<CaseFormType>();
  const p = path as Path<CaseFormType>;
  const deceased = watch(`${path}.deceased` as Path<CaseFormType>);
  const { fields: gg, append: appendGg, remove: removeGg } = useFieldArray({
    control,
    name: `${path}.grandchildren` as FieldArrayPath<CaseFormType>,
  });
  void p;

  return (
    <div className="person-row nested-row">
      <div className="row">
        <label className="grow">
          Tên
          <input {...register(`${path}.name` as Path<CaseFormType>)} />
        </label>
        <label className="inline">
          <input type="checkbox" {...register(`${path}.deceased` as Path<CaseFormType>)} />
          Đã mất
        </label>
        {deceased && (
          <label>
            Ngày mất
            <input type="date" {...register(`${path}.dateOfDeath` as Path<CaseFormType>)} />
          </label>
        )}
        <button type="button" onClick={onRemove} className="danger">
          ×
        </button>
      </div>
      {deceased && (
        <div className="nested">
          <em>Chắt (thế vị tiếp theo Đ.652)</em>
          {gg.map((g, gi) => (
            <div key={g.id} className="person-row nested-row">
              <div className="row">
                <label className="grow">
                  Tên
                  <input {...register(`${path}.grandchildren.${gi}.name` as Path<CaseFormType>)} />
                </label>
                <button type="button" onClick={() => removeGg(gi)} className="danger">
                  ×
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => appendGg(emptyChild())}>
            + Thêm chắt
          </button>
        </div>
      )}
    </div>
  );
}

function SimplePersonList({
  name,
  title,
  hint,
}: {
  name: 'parents' | 'siblings' | 'grandparents' | 'greatGrandparents' | 'uncleAunts';
  title: string;
  hint?: string;
}) {
  const { control, register } = useFormContext<CaseFormType>();
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <section>
      <h2>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
      {fields.map((f, i) => (
        <div key={f.id} className="person-row">
          <div className="row">
            <label className="grow">
              Tên
              <input {...register(`${name}.${i}.name`)} />
            </label>
            <label className="inline">
              <input type="checkbox" {...register(`${name}.${i}.disqualified`)} />
              Bị tước (Đ.621)
            </label>
            <label className="inline">
              <input type="checkbox" {...register(`${name}.${i}.renounced`)} />
              Từ chối (Đ.620)
            </label>
            <button type="button" onClick={() => remove(i)} className="danger">
              ×
            </button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => append(emptyPerson())}>
        + Thêm
      </button>
    </section>
  );
}

function AssetsSection() {
  const { control, register } = useFormContext<CaseFormType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'assets' });
  return (
    <section>
      <h2>Tài sản (di sản)</h2>
      <p className="hint">Liệt kê mọi tài sản thuộc quyền sở hữu của người để lại di sản tại thời điểm chết.</p>
      <details className="law-hint">
        <summary>Khi nào đánh dấu &ldquo;Tài sản chung vợ chồng&rdquo;?</summary>
        <div className="law-hint-body">
          <p>
            <strong>Đánh dấu</strong> — tài sản chung theo Đ.33 Luật HN&amp;GĐ 2014:
          </p>
          <ul>
            <li>Thu nhập từ lao động, kinh doanh của vợ/chồng trong thời kỳ hôn nhân.</li>
            <li>Nhà, đất, xe, tài khoản mua bằng thu nhập chung sau khi cưới.</li>
            <li>
              Tài sản được tặng cho <em>chung</em> hoặc thừa kế <em>chung</em> cho cả hai vợ chồng.
            </li>
            <li>Hoa lợi, lợi tức phát sinh từ tài sản chung.</li>
            <li>
              Quyền sử dụng đất có được sau khi kết hôn (trừ trường hợp được thừa kế riêng hoặc tặng
              riêng).
            </li>
          </ul>
          <p>
            <strong>Không đánh dấu</strong> — tài sản riêng theo Đ.43:
          </p>
          <ul>
            <li>Tài sản có trước khi kết hôn.</li>
            <li>
              Được thừa kế <em>riêng</em> hoặc tặng cho <em>riêng</em> cho một người trong thời kỳ
              hôn nhân.
            </li>
            <li>Đã được chia riêng theo Đ.38, Đ.39, Đ.40.</li>
            <li>Tài sản phục vụ nhu cầu thiết yếu cá nhân.</li>
            <li>Tài sản hình thành từ tài sản riêng (tiền riêng mua ra cái mới).</li>
            <li>
              Đề bài ghi rõ <em>&ldquo;tài sản riêng của A&rdquo;</em> hoặc <em>&ldquo;B&rdquo;</em>.
            </li>
          </ul>
          <p className="law-hint-note">
            Khi đánh dấu, hệ thống áp dụng Đ.66 Luật HN&amp;GĐ — tài sản chung chia đôi: một nửa là
            phần của vợ/chồng còn sống, nửa còn lại mới thuộc di sản để chia thừa kế.
          </p>
        </div>
      </details>
      {fields.map((f, i) => (
        <div key={f.id} className="person-row">
          <div className="row">
            <label className="grow">
              Mô tả
              <input {...register(`assets.${i}.description`)} placeholder="Nhà số 123 đường X" />
            </label>
            <label>
              Giá trị (VND)
              <input {...register(`assets.${i}.value`)} inputMode="numeric" placeholder="1000000000" />
            </label>
            <label>
              Loại
              <select {...register(`assets.${i}.type`)}>
                <option value="real_estate">Bất động sản</option>
                <option value="movable">Động sản</option>
                <option value="cash">Tiền mặt</option>
                <option value="bank_account">Tài khoản NH</option>
                <option value="security">Chứng khoán</option>
                <option value="other">Khác</option>
              </select>
            </label>
            <label className="inline">
              <input type="checkbox" {...register(`assets.${i}.isCommonMarital`)} />
              Tài sản chung vợ chồng
            </label>
            <button type="button" onClick={() => remove(i)} className="danger">
              ×
            </button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => append(emptyAsset())}>
        + Thêm tài sản
      </button>
    </section>
  );
}

function ObligationsSection() {
  const { control, register } = useFormContext<CaseFormType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'obligations' });
  return (
    <section>
      <h2>Nghĩa vụ tài sản</h2>
      <p className="hint">Nợ và nghĩa vụ phải thanh toán từ di sản — theo thứ tự ưu tiên Đ.658.</p>
      {fields.map((f, i) => (
        <div key={f.id} className="person-row">
          <div className="row">
            <label className="grow">
              Mô tả
              <input {...register(`obligations.${i}.description`)} placeholder="Chi phí mai táng" />
            </label>
            <label>
              Số tiền (VND)
              <input {...register(`obligations.${i}.amount`)} inputMode="numeric" />
            </label>
            <label>
              Loại (theo Đ.658)
              <select {...register(`obligations.${i}.category`)}>
                <option value="funeral">1. Mai táng</option>
                <option value="unpaid_alimony">2. Cấp dưỡng còn thiếu</option>
                <option value="estate_preservation">3. Bảo quản di sản</option>
                <option value="dependent_allowance">4. Trợ cấp người nương nhờ</option>
                <option value="unpaid_wages">5. Công lao động</option>
                <option value="damages">6. Bồi thường thiệt hại</option>
                <option value="state_taxes">7. Thuế, NSNN</option>
                <option value="other_debts">8. Nợ khác</option>
                <option value="fines">9. Tiền phạt</option>
                <option value="other">10. Khác</option>
              </select>
            </label>
            <button type="button" onClick={() => remove(i)} className="danger">
              ×
            </button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => append(emptyObligation())}>
        + Thêm nghĩa vụ
      </button>
    </section>
  );
}

function WillSection() {
  const { register, watch, control } = useFormContext<CaseFormType>();
  const has = watch('will.hasWill');
  const { fields: provs, append: appendProv, remove: removeProv } = useFieldArray({
    control,
    name: 'will.provisions',
  });
  const { fields: beqs, append: appendBeq, remove: removeBeq } = useFieldArray({
    control,
    name: 'will.bequests',
  });
  const hasWorship = watch('will.hasWorship');

  return (
    <section>
      <h2>Di chúc</h2>
      <label className="inline">
        <input type="checkbox" {...register('will.hasWill')} />
        Người để lại di sản có di chúc
      </label>

      {has && (
        <div className="subfields">
          <div className="row">
            <label>
              Ngày lập di chúc
              <input type="date" {...register('will.dateCreated')} />
            </label>
            <label>
              Hình thức (Đ.627–629)
              <select {...register('will.form')}>
                <option value="written_notarized">Công chứng/chứng thực (Đ.635)</option>
                <option value="written_witnessed">Văn bản có người làm chứng (Đ.634)</option>
                <option value="written_without_witness">Văn bản không có người làm chứng (Đ.633)</option>
                <option value="oral">Miệng (Đ.629)</option>
              </select>
            </label>
            <label>
              Năng lực người lập (Đ.625, 630)
              <select {...register('will.testatorCapacity')}>
                <option value="sound_mind">Minh mẫn, sáng suốt</option>
                <option value="uncertain">Không chắc chắn</option>
                <option value="lacked_capacity">Không đủ năng lực</option>
              </select>
            </label>
            <label className="inline">
              <input type="checkbox" {...register('will.duress')} />
              Bị đe dọa/cưỡng ép (Đ.630)
            </label>
          </div>

          <h3>Điều khoản phân chia</h3>
          {provs.map((p, i) => (
            <ProvisionRow key={p.id} index={i} onRemove={() => removeProv(i)} />
          ))}
          <button type="button" onClick={() => appendProv(emptyProvision())}>
            + Thêm điều khoản
          </button>

          <h3>Di tặng (Đ.646)</h3>
          {beqs.map((b, i) => (
            <div key={b.id} className="person-row">
              <div className="row">
                <label className="grow">
                  Tên người nhận
                  <input {...register(`will.bequests.${i}.recipientName`)} />
                </label>
                <label className="grow">
                  Mô tả
                  <input {...register(`will.bequests.${i}.description`)} />
                </label>
                <label>
                  Giá trị
                  <input {...register(`will.bequests.${i}.value`)} inputMode="numeric" />
                </label>
                <button type="button" onClick={() => removeBeq(i)} className="danger">
                  ×
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => appendBeq(emptyBequest())}>
            + Thêm di tặng
          </button>

          <h3>Di sản thờ cúng (Đ.645)</h3>
          <label className="inline">
            <input type="checkbox" {...register('will.hasWorship')} />
            Có dành phần di sản cho thờ cúng
          </label>
          {hasWorship && (
            <div className="row">
              <label className="grow">
                Mô tả
                <input {...register('will.worshipDescription')} />
              </label>
              <label>
                Giá trị
                <input {...register('will.worshipValue')} inputMode="numeric" />
              </label>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function useFamilyMembers() {
  const { control } = useFormContext<CaseFormType>();
  const spouse = useWatch({ control, name: 'spouse' });
  const children = useWatch({ control, name: 'children' });
  const parents = useWatch({ control, name: 'parents' });
  const siblings = useWatch({ control, name: 'siblings' });
  const grandparents = useWatch({ control, name: 'grandparents' });
  const greatGrandparents = useWatch({ control, name: 'greatGrandparents' });
  const uncleAunts = useWatch({ control, name: 'uncleAunts' });

  return useMemo(() => {
    const out: Array<{ id: string; name: string; role: string }> = [];
    if (spouse?.hasSpouse && spouse.name) {
      out.push({ id: 'spouse', name: spouse.name, role: 'Vợ/chồng' });
    }
    const walk = (
      nodes: Array<{ id: string; name: string; grandchildren?: unknown[] }>,
      role: string,
      nextRole: string,
    ) => {
      for (const n of nodes) {
        if (n.name) out.push({ id: n.id, name: n.name, role });
        if (Array.isArray(n.grandchildren) && n.grandchildren.length > 0) {
          walk(
            n.grandchildren as Array<{ id: string; name: string; grandchildren?: unknown[] }>,
            nextRole,
            nextRole === 'Cháu' ? 'Chắt' : 'Hậu duệ',
          );
        }
      }
    };
    if (children) walk(children, 'Con', 'Cháu');
    for (const p of parents ?? []) if (p.name) out.push({ id: p.id, name: p.name, role: 'Cha/mẹ' });
    for (const p of siblings ?? []) if (p.name) out.push({ id: p.id, name: p.name, role: 'Anh/chị/em ruột' });
    for (const p of grandparents ?? []) if (p.name) out.push({ id: p.id, name: p.name, role: 'Ông/bà' });
    for (const p of greatGrandparents ?? []) if (p.name) out.push({ id: p.id, name: p.name, role: 'Cụ' });
    for (const p of uncleAunts ?? []) if (p.name) out.push({ id: p.id, name: p.name, role: 'Bác/chú/cậu/cô/dì' });
    return out;
  }, [spouse, children, parents, siblings, grandparents, greatGrandparents, uncleAunts]);
}

function ProvisionRow({ index, onRemove }: { index: number; onRemove: () => void }) {
  const { register, control, setValue } = useFormContext<CaseFormType>();
  const kind = useWatch({ control, name: `will.provisions.${index}.allocationKind` });
  const assets = useWatch({ control, name: 'assets' }) ?? [];
  const ref = useWatch({ control, name: `will.provisions.${index}.beneficiaryRef` }) ?? '';
  const family = useFamilyMembers();

  const initialMode: 'family' | 'external' = ref.startsWith('external:') ? 'external' : 'family';
  const [mode, setMode] = useState<'family' | 'external'>(initialMode);

  const familyId = mode === 'family' ? ref : '';
  const externalName = mode === 'external' ? ref.slice('external:'.length) : '';

  const setRef = (v: string) => setValue(`will.provisions.${index}.beneficiaryRef`, v);

  const switchMode = (next: 'family' | 'external') => {
    setMode(next);
    setRef(next === 'external' ? 'external:' : '');
  };

  return (
    <div className="person-row">
      <div className="row">
        <div className="beneficiary-block grow">
          <span className="field-label">Người hưởng</span>
          <div className="mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className={mode === 'family' ? 'active' : ''}
              onClick={() => switchMode('family')}
            >
              Trong gia đình
            </button>
            <button
              type="button"
              role="tab"
              className={mode === 'external' ? 'active' : ''}
              onClick={() => switchMode('external')}
            >
              Ngoài gia đình
            </button>
          </div>
          {mode === 'family' ? (
            <select value={familyId} onChange={(e) => setRef(e.target.value)}>
              <option value="">— Chọn người đã nhập ở phần trên —</option>
              {family.length === 0 && (
                <option value="" disabled>
                  (Chưa có người nào trong gia đình — nhập tên ở các section trên)
                </option>
              )}
              {family.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.role}: {m.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={externalName}
              onChange={(e) => setRef(`external:${e.target.value}`)}
              placeholder="Ví dụ: Nguyễn Thị X, Hội Chữ thập đỏ, chùa Y..."
            />
          )}
        </div>
        <label>
          Cách phân bổ
          <select {...register(`will.provisions.${index}.allocationKind`)}>
            <option value="percentage">Theo %</option>
            <option value="fixed_amount">Số tiền cố định</option>
            <option value="specific_asset">Tài sản cụ thể</option>
          </select>
        </label>
        {kind === 'percentage' && (
          <label>
            % di sản
            <input {...register(`will.provisions.${index}.percent`)} inputMode="numeric" />
          </label>
        )}
        {kind === 'fixed_amount' && (
          <label>
            Số tiền (VND)
            <input {...register(`will.provisions.${index}.fixedAmount`)} inputMode="numeric" />
          </label>
        )}
        {kind === 'specific_asset' && (
          <label className="grow">
            Tài sản (nhấn giữ Ctrl để chọn nhiều)
            <Controller
              control={control}
              name={`will.provisions.${index}.specificAssetIds`}
              render={({ field }) => (
                <select
                  multiple
                  value={field.value}
                  onChange={(e) =>
                    field.onChange(Array.from(e.target.selectedOptions).map((o) => o.value))
                  }
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.description || '(chưa đặt tên)'}
                    </option>
                  ))}
                </select>
              )}
            />
          </label>
        )}
        <button type="button" onClick={onRemove} className="danger">
          ×
        </button>
      </div>
    </div>
  );
}
