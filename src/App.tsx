import { useState } from 'react';
import { calculateInheritance } from './domain/pipeline';
import type { Result } from './domain/types';
import { CaseForm } from './ui/CaseForm';
import { ResultView } from './ui/ResultView';
import { formToCase } from './ui/toCase';
import type { CaseForm as CaseFormType } from './ui/formTypes';
import './App.css';

function App() {
  const [result, setResult] = useState<Result | null>(null);

  const handleCalc = (form: CaseFormType) => {
    const c = formToCase(form);
    const r = calculateInheritance(c);
    setResult(r);
    setTimeout(() => {
      document.getElementById('result-anchor')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="app">
      <header>
        <p className="pretitle">BỘ LUẬT DÂN SỰ 2015</p>
        <h1>Tính toán thừa kế Việt Nam</h1>
        <p className="tagline">
          <span className="rule" aria-hidden="true" />
          Phần thứ tư · Điều 609–662
          <span className="rule" aria-hidden="true" />
        </p>
        <svg
          className="ornament"
          viewBox="0 0 200 16"
          width="200"
          height="16"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M0 8 L70 8 M130 8 L200 8 M88 8 L112 8"
            stroke="currentColor"
            strokeWidth="0.6"
            fill="none"
          />
          <circle cx="100" cy="8" r="3.2" fill="currentColor" />
          <circle cx="100" cy="8" r="1.4" fill="var(--paper)" />
          <circle cx="78" cy="8" r="1.6" fill="currentColor" />
          <circle cx="122" cy="8" r="1.6" fill="currentColor" />
        </svg>
        <p className="notice">
          <strong>Lưu ý.</strong> Kết quả mang tính tham khảo, không thay thế tư vấn pháp lý chính
          thức. Công cụ chạy hoàn toàn trong trình duyệt — thông tin bạn nhập không rời khỏi máy.
        </p>
      </header>

      <main>
        <CaseForm onSubmit={handleCalc} />
        <div id="result-anchor" />
        {result && <ResultView result={result} />}
      </main>

      <footer>
        <p>
          Nguồn: Bộ luật Dân sự 2015 (Luật số 91/2015/QH13). Nội dung điều luật hiển thị là bản rút
          gọn; vui lòng tham chiếu văn bản chính thức khi sử dụng trong nghiệp vụ.
        </p>
        <p className="owner">
          © {new Date().getFullYear()} Luân B. — liên hệ:{' '}
          <a href="mailto:luanbhk@gmail.com">luanbhk@gmail.com</a>
        </p>
      </footer>
    </div>
  );
}

export default App;
