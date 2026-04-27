# Tính toán thừa kế Việt Nam (`thua-ke-vn`)

Công cụ web hỗ trợ tính toán phần di sản thừa kế theo **Bộ luật Dân sự 2015**
(Luật số 91/2015/QH13), Phần thứ tư · Điều 609–662.

> **Lưu ý pháp lý.** Kết quả mang tính tham khảo, **không thay thế tư vấn pháp lý
> chính thức** từ luật sư hoặc cơ quan có thẩm quyền. Khi sử dụng cho mục đích
> nghiệp vụ, vui lòng đối chiếu trực tiếp với văn bản luật.

> **Quyền riêng tư.** Toàn bộ tính toán chạy trong trình duyệt của bạn — thông
> tin về vụ việc **không được gửi đi đâu cả**, không có backend, không có
> tracking, không có lưu trữ phía server.

## Tính năng

- Khai báo người để lại di sản, di sản, người thừa kế (theo hàng và theo di chúc).
- Tính chia thừa kế **theo pháp luật** (Điều 651) và **theo di chúc** (Điều 624–648).
- Áp dụng quy định về **thừa kế thế vị** (Điều 652).
- Áp dụng quy định về **người thừa kế không phụ thuộc nội dung di chúc** (Điều 644).
- Hiển thị kết quả kèm **trích dẫn điều luật** áp dụng cho từng bước tính.

## Stack công nghệ

- **React 19** + **TypeScript**
- **Vite 8** (dev/build)
- **react-hook-form** + **Zod** (form & validation)
- **pnpm** (package manager)
- **Netlify** (deploy)

## Chạy local

Yêu cầu: **Node 20+**, **pnpm 9+**.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # build production vào ./dist
pnpm preview      # xem thử bản build
pnpm lint         # ESLint
```

## Cấu trúc thư mục

```
src/
├── domain/            # Logic nghiệp vụ thuần — không phụ thuộc UI
│   ├── citations.ts   # Trích dẫn điều luật BLDS 2015
│   ├── helpers.ts
│   ├── pipeline.ts    # Pipeline tính toán
│   ├── stages/        # Các bước trong pipeline
│   └── types.ts       # Domain types (Case, Result, …)
└── ui/                # React components
    ├── CaseForm.tsx
    ├── ResultView.tsx
    ├── Seal.tsx
    ├── formTypes.ts
    └── toCase.ts      # Mapping form → domain Case
```

Phân tách `domain/` ↔ `ui/` cho phép kiểm thử logic độc lập với React và
giúp dễ port sang môi trường khác (CLI, server, …) nếu cần.

## Deploy

Project được cấu hình sẵn cho **Netlify** (xem `netlify.toml`):

```bash
netlify deploy           # preview
netlify deploy --prod    # production
```

SPA fallback và security headers (CSP nhẹ, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`, …) đã được khai báo
trong `netlify.toml`.

## Phạm vi & giới hạn

- Áp dụng **BLDS 2015**. Khi luật được sửa đổi/bổ sung, công cụ có thể không
  còn chính xác cho đến khi cập nhật.
- Không xử lý các tình huống đặc thù như: tranh chấp di sản, thừa kế có yếu
  tố nước ngoài, di sản dùng vào việc thờ cúng (Điều 645) ở mức độ phức tạp,
  di tặng (Điều 646) khi có xung đột với phần bắt buộc, v.v.
- Không thay thế thẩm định của Toà án/công chứng viên/luật sư.

## Đóng góp

Mọi báo lỗi hoặc góp ý đều được hoan nghênh — vui lòng mở issue/PR trên
GitHub. Đặc biệt cần phản hồi từ:

- **Luật sư / chuyên gia pháp lý**: chỗ nào diễn giải sai luật.
- **Người dùng cuối**: tình huống thực tế chưa hỗ trợ tốt.

## Giấy phép

[Apache License 2.0](./LICENSE) — © 2026 Luân B.
