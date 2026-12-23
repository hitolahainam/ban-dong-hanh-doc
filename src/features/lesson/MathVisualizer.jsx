import { useState, useEffect } from 'react';
import { Play, RotateCcw, Sparkles, Scale } from 'lucide-react';

/**
 * 1. Bảng đặt tính cộng / trừ số thập phân có đường gióng thẳng dấu phẩy chạy từng bước
 */
function DecimalColumnVisualizer({ data }) {
  const {
    top = '7,8',
    bottom = '11,6',
    operator = '+',
    result = '19,4',
    note = 'Đặt hai dấu phẩy thẳng cột với nhau',
    padZero = false,
  } = data || {};

  const [animStep, setAnimStep] = useState(0); // 0: ban đầu, 1: gióng dấu phẩy, 2: tính kết quả

  useEffect(() => {
    setAnimStep(0);
  }, [top, bottom, operator, result]);

  const splitDecimal = (numStr) => {
    const str = String(numStr || '');
    const parts = str.split(',');
    return {
      intPart: parts[0] || '0',
      decPart: parts[1] !== undefined ? parts[1] : '',
    };
  };

  const t = splitDecimal(top);
  const b = splitDecimal(bottom);
  const r = splitDecimal(result);

  const handlePlay = () => {
    setAnimStep(1);
    setTimeout(() => setAnimStep(2), 900);
  };

  return (
    <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 to-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-800">
          <Sparkles className="h-3.5 w-3.5" />
          Minh họa đặt tính thẳng cột dấu phẩy
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 cursor-pointer transition"
          >
            <Play className="h-3.5 w-3.5" />
            Xem từng bước
          </button>
          <button
            type="button"
            onClick={() => setAnimStep(0)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
            title="Làm lại"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bảng đặt tính có cột dấu phẩy ở giữa */}
      <div className="relative mx-auto max-w-xs rounded-2xl bg-white border border-slate-200 p-5 shadow-xs font-mono">
        {/* Đường gióng dọc đi qua dấu phẩy */}
        <div
          className={`pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-5 rounded-full transition-all duration-500 ${
            animStep >= 1
              ? 'bg-rose-100/90 border border-dashed border-rose-400 opacity-100'
              : 'opacity-0'
          }`}
        />

        <div className="relative grid grid-cols-[28px_1fr_20px_1fr] items-center gap-y-2 text-2xl sm:text-3xl font-black text-slate-800">
          {/* Dòng 1: Số thứ nhất */}
          <span />
          <span className="text-right pr-1">{t.intPart}</span>
          <span
            className={`text-center transition-all duration-500 ${
              animStep >= 1 ? 'text-rose-600 scale-125' : 'text-slate-800'
            }`}
          >
            {t.decPart !== '' ? ',' : ''}
          </span>
          <span className="text-left pl-1">
            {t.decPart}
            {padZero && animStep >= 1 && (
              <span className="text-blue-600 animate-pulse">0</span>
            )}
          </span>

          {/* Dòng 2: Dấu phép tính + Số thứ hai */}
          <span className="text-teal-600 font-black">{operator}</span>
          <span className="text-right pr-1">{b.intPart}</span>
          <span
            className={`text-center transition-all duration-500 ${
              animStep >= 1 ? 'text-rose-600 scale-125' : 'text-slate-800'
            }`}
          >
            {b.decPart !== '' ? ',' : ''}
          </span>
          <span className="text-left pl-1">{b.decPart}</span>

          {/* Gạch ngang */}
          <div className="col-span-4 my-1 h-1 rounded-full bg-slate-800" />

          {/* Dòng 3: Kết quả */}
          <span />
          <span
            className={`text-right pr-1 transition-all duration-500 ${
              animStep >= 2
                ? 'opacity-100 translate-y-0 text-emerald-700'
                : 'opacity-20 translate-y-1 text-slate-400'
            }`}
          >
            {animStep >= 2 ? r.intPart : '?'}
          </span>
          <span
            className={`text-center transition-all duration-500 ${
              animStep >= 2 ? 'opacity-100 text-rose-600 scale-125' : 'opacity-20'
            }`}
          >
            {r.decPart !== '' ? ',' : ''}
          </span>
          <span
            className={`text-left pl-1 transition-all duration-500 ${
              animStep >= 2
                ? 'opacity-100 translate-y-0 text-emerald-700'
                : 'opacity-20 translate-y-1 text-slate-400'
            }`}
          >
            {animStep >= 2 ? r.decPart : '?'}
          </span>
        </div>
      </div>

      {/* Ghi chú theo từng bước */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-900 text-center">
        {animStep === 0 && note}
        {animStep === 1 && 'Bước 1: Gióng các dấu phẩy (màu đỏ) thẳng hàng dọc với nhau.'}
        {animStep === 2 &&
          `Bước 2: Thực hiện phép ${operator === '+' ? 'cộng' : 'trừ'} từ phải sang trái, rồi hạ dấu phẩy thẳng cột -> Kết quả: ${result}`}
      </div>
    </div>
  );
}

/**
 * 2. Biểu đồ cột chiều cao động (Minh họa bài toán Rô-bốt - Mi - Mai)
 */
function HeightBarsVisualizer({ data }) {
  const [step, setStep] = useState(1);
  const items = data?.items || [
    { name: 'Rô-bốt', base: 0.9, extra: 0, total: 0.9, color: 'bg-blue-500' },
    { name: 'Mi', base: 0.9, extra: 0.35, total: 1.25, color: 'bg-teal-500' },
    { name: 'Mai', base: 1.25, extra: 0.31, total: 1.56, color: 'bg-amber-500' },
  ];
  const maxVal = 1.8;

  return (
    <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/60 to-white p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-extrabold text-blue-800">
          <Sparkles className="h-3.5 w-3.5" />
          Sơ đồ chiều cao trực quan (đơn vị: mét)
        </span>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer transition ${
                step === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-blue-50'
              }`}
            >
              {s === 1 ? '1. Rô-bốt' : s === 2 ? '2. Thêm Mi' : '3. Thêm Mai'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-around gap-4 h-52 rounded-2xl bg-white border border-slate-200 px-4 pt-6 pb-3">
        {items.map((item, idx) => {
          const visible = idx + 1 <= step;
          const baseH = Math.round((item.base / maxVal) * 140);
          const extraH = Math.round((item.extra / maxVal) * 140);
          return (
            <div key={item.name} className="flex flex-col items-center gap-1.5 w-24">
              <span
                className={`text-xs font-black transition-opacity duration-500 ${
                  visible ? 'opacity-100 text-slate-800' : 'opacity-0'
                }`}
              >
                {String(item.total).replace('.', ',')} m
              </span>

              <div className="flex flex-col-reverse items-center w-14 overflow-hidden rounded-t-xl bg-slate-100">
                <div
                  className="w-full bg-blue-500 transition-all duration-700 flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ height: visible ? `${baseH}px` : '0px' }}
                >
                  {visible && `${String(item.base).replace('.', ',')}`}
                </div>
                {item.extra > 0 && (
                  <div
                    className={`w-full ${
                      idx === 1 ? 'bg-amber-400 text-amber-950' : 'bg-teal-500 text-white'
                    } transition-all duration-700 flex items-center justify-center text-[10px] font-extrabold border-b border-white/60`}
                    style={{ height: visible ? `${extraH}px` : '0px' }}
                  >
                    {visible && `+${String(item.extra).replace('.', ',')}`}
                  </div>
                )}
              </div>

              <span className="text-xs font-extrabold text-slate-700">{item.name}</span>
            </div>
          );
        })}
      </div>

      <p className="text-xs font-semibold text-slate-600 text-center">
        {step === 1 && 'Rô-bốt cao 0,9 m (cột xanh dương).'}
        {step === 2 && 'Mi cao hơn Rô-bốt 0,35 m -> Ghép thêm đoạn màu vàng: 0,9 + 0,35 = 1,25 m.'}
        {step === 3 && 'Mai cao hơn Mi 0,31 m -> Mai cao hơn Rô-bốt chính là tổng hai phần nhô lên: 0,35 + 0,31 = 0,66 m.'}
      </p>
    </div>
  );
}

/**
 * 3. Cân đĩa thăng bằng trực quan (Minh họa bài Cáo và Thỏ)
 */
function BalanceScaleVisualizer() {
  const [scene, setScene] = useState(1); // 1: Cân Cáo, 2: Cân Thỏ

  return (
    <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/60 to-white p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-extrabold text-purple-800">
          <Scale className="h-3.5 w-3.5" />
          Mô phỏng cân đĩa thăng bằng
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setScene(1)}
            className={`rounded-lg px-3 py-1 text-xs font-bold cursor-pointer transition ${
              scene === 1
                ? 'bg-purple-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Cân 1: Tìm Cáo
          </button>
          <button
            type="button"
            onClick={() => setScene(2)}
            className={`rounded-lg px-3 py-1 text-xs font-bold cursor-pointer transition ${
              scene === 2
                ? 'bg-purple-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Cân 2: Tìm Thỏ
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col items-center">
        {/* Hai đĩa cân */}
        <div className="w-full max-w-md flex items-end justify-between gap-4">
          <div className="flex-1 rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-3 text-center transition-all duration-500">
            <p className="text-[11px] font-bold uppercase text-blue-600">Đĩa cân trái</p>
            <p className="mt-1 text-base font-black text-slate-900">
              {scene === 1 ? 'Quả cân 5 kg' : '🦊 Cáo (4,8 kg)'}
            </p>
          </div>

          <div className="text-xl font-black text-purple-600 pb-3">=</div>

          <div className="flex-1 rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-3 text-center transition-all duration-500">
            <p className="text-[11px] font-bold uppercase text-amber-700">Đĩa cân phải</p>
            <p className="mt-1 text-base font-black text-slate-900">
              {scene === 1 ? '🦊 Cáo + 0,2 kg (200 g)' : '🐰 Thỏ + 2,5 kg (2 kg 500 g)'}
            </p>
          </div>
        </div>

        {/* Thanh cân & trụ */}
        <div className="mt-2 h-2 w-full max-w-md rounded-full bg-slate-700" />
        <div className="h-6 w-3 bg-slate-600" />
        <div className="h-3 w-24 rounded-full bg-slate-700" />

        <p className="mt-3 rounded-xl bg-purple-50 border border-purple-200 px-3.5 py-2 text-xs font-bold text-purple-900 text-center">
          {scene === 1
            ? 'Bớt quả cân 0,2 kg ở đĩa phải -> Cân nặng của Cáo = 5 - 0,2 = 4,8 (kg).'
            : 'Bớt quả cân 2,5 kg ở đĩa phải -> Cân nặng của Thỏ = 4,8 - 2,5 = 2,3 (kg).'}
        </p>
      </div>
    </div>
  );
}

/**
 * 4. Biểu đồ thanh so sánh ngang (Minh họa bài giấy vụn Mai - Nam - Việt)
 */
function ComparisonBarsVisualizer({ data }) {
  const rows = data?.rows || [
    { label: 'Mai', value: 2.5, unit: 'kg', color: 'bg-blue-500' },
    { label: 'Nam', value: 3.25, unit: 'kg', color: 'bg-teal-500', highlight: true },
    { label: 'Việt', value: 2.4, unit: 'kg', color: 'bg-amber-500' },
  ];
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/60 to-white p-4 space-y-3">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-800">
        <Sparkles className="h-3.5 w-3.5" />
        Biểu đồ so sánh lượng giấy vụn
      </span>
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        {rows.map((r) => {
          const pct = Math.round((r.value / max) * 100);
          return (
            <div key={r.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>
                  {r.label} {r.highlight ? '⭐ (Nhiều nhất)' : ''}
                </span>
                <span>
                  {String(r.value).replace('.', ',')} {r.unit}
                </span>
              </div>
              <div className="h-5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${r.color} transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MathVisualizer({ visual }) {
  if (!visual || !visual.type) return null;

  if (visual.type === 'decimal_column') {
    return <DecimalColumnVisualizer data={visual.data} />;
  }
  if (visual.type === 'height_bars') {
    return <HeightBarsVisualizer data={visual.data} />;
  }
  if (visual.type === 'balance_scale') {
    return <BalanceScaleVisualizer />;
  }
  if (visual.type === 'comparison_bars') {
    return <ComparisonBarsVisualizer data={visual.data} />;
  }
  return null;
}