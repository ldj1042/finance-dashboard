
"use client";

import { useState } from "react";

import {
  Calculator,
  ArrowRight,
  ArrowDownUp,
  Wallet,
  Banknote,
  Info,
  CircleAlert,
} from "lucide-react";

type Exchange = {
  symbol: string;
  name: string;
  currency: string;
  unit: number;
  price: number;
};

const currencies = [
  { code: "USD", name: "미국 달러" },
  { code: "JPY", name: "일본 엔" },
  { code: "EUR", name: "유럽 유로" },
  { code: "CNY", name: "중국 위안" },
  { code: "GBP", name: "영국 파운드" },
];

// 숫자 표시
function formatNumber(value: number) {
  return value.toLocaleString("ko-KR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function ExchangeCalculator({
  exchanges,
}: {
  exchanges: Exchange[];
}) {
  const [selectedCurrency, setSelectedCurrency] =
    useState("USD");

  const [amount, setAmount] = useState("1000000");

  const [reverse, setReverse] = useState(false);

  // 선택한 통화 정보
  const exchange = exchanges.find(
    (item) => item.currency === selectedCurrency
  );

  const currencyName =
    currencies.find(
      (item) => item.code === selectedCurrency
    )?.name ?? selectedCurrency;

  // 외화 1단위 기준 환율
  const rate =
    exchange && exchange.unit > 0
      ? exchange.price / exchange.unit
      : 0;

  const inputAmount = Number(amount);

  // 환율 데이터 유효성 검사
  const validRate =
    Number.isFinite(rate) && rate > 0;

  // 입력 금액 유효성 검사
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(inputAmount) &&
    inputAmount >= 0;

  const valid = validRate && validAmount;

  // 환율 계산
  const result = valid
    ? reverse
      ? inputAmount * rate
      : inputAmount / rate
    : 0;

  const validResult =
    valid && Number.isFinite(result);

  // 입력 및 결과 통화
  const inputCurrency = reverse
    ? selectedCurrency
    : "KRW";

  const outputCurrency = reverse
    ? "KRW"
    : selectedCurrency;

  const inputName = reverse
    ? currencyName
    : "대한민국 원";

  const outputName = reverse
    ? "대한민국 원"
    : currencyName;

  return (
    <section className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      {/* 계산기 제목 */}
      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Calculator size={26} />
        </div>

        <div>
          <p className="mb-1 text-xs font-semibold tracking-widest text-blue-600">
            CURRENCY CONVERTER
          </p>

          <h2 className="text-xl font-bold text-slate-900">
            환율 계산기
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            수신한 최신 환율을 기준으로 금액을 환산합니다.
          </p>
        </div>

      </div>

      {/* 통화 선택 */}
      <div className="mt-8">

        <label
          htmlFor="exchange-currency"
          className="mb-3 block text-sm font-semibold text-slate-700"
        >
          환산할 통화
        </label>

        <select
          id="exchange-currency"
          value={selectedCurrency}
          onChange={(e) =>
            setSelectedCurrency(e.target.value)
          }
          className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-4 font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >

          {currencies.map((currency) => (
            <option
              key={currency.code}
              value={currency.code}
            >
              {currency.name} ({currency.code})
            </option>
          ))}

        </select>

      </div>

      {/* 환산 방향 선택 */}
      <div className="mt-5">

        <p className="mb-3 text-sm font-semibold text-slate-700">
          환산 방향
        </p>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">

          <button
            type="button"
            aria-pressed={!reverse}
            onClick={() => setReverse(false)}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              !reverse
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            원화
            <ArrowRight size={16} />
            외화
          </button>

          <button
            type="button"
            aria-pressed={reverse}
            onClick={() => setReverse(true)}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              reverse
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            외화
            <ArrowRight size={16} />
            원화
          </button>

        </div>

      </div>

      {/* 금액 입력 영역 */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <label
            htmlFor="exchange-amount"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600"
          >
            <Wallet size={18} />
            입력 금액
          </label>

          <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
            {inputCurrency}
          </span>

        </div>

        <p className="mt-3 text-xs text-slate-500">
          {inputName}
        </p>

        <input
          id="exchange-amount"
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="금액을 입력하세요"
          aria-invalid={!validAmount}
          className="mt-3 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-4 text-2xl font-bold tabular-nums text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-3xl"
        />

        {amount.trim() !== "" && !validAmount && (
          <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
            <CircleAlert size={16} />
            유효한 0 이상의 금액을 입력하세요.
          </div>
        )}

      </div>

      {/* 환산 방향 변경 버튼 */}
      <div className="relative my-5 flex items-center justify-center">

        <div className="absolute inset-x-0 border-t border-slate-200" />

        <button
          type="button"
          onClick={() => setReverse((previous) => !previous)}
          className="relative flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-blue-600 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
        >
          <ArrowDownUp size={18} />
          환산 방향 변경
        </button>

      </div>

      {/* 환산 결과 영역 */}
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
            <Banknote size={20} />
            환산 결과
          </div>

          <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-600 shadow-sm">
            {outputCurrency}
          </span>

        </div>

        <p className="mt-4 text-sm text-slate-500">
          {outputName}
        </p>

        <div
          aria-live="polite"
          className="mt-2 break-all text-3xl font-bold tracking-tight tabular-nums text-blue-700 sm:text-4xl"
        >
          {validResult
            ? formatNumber(result)
            : "-"}
        </div>

        <p className="mt-2 text-sm font-medium text-blue-500">
          {outputCurrency}
        </p>

        {/* 적용 환율 */}
        <div className="mt-6 border-t border-blue-200/60 pt-5">

          <p className="text-xs font-semibold text-slate-500">
            적용 환율
          </p>

          {exchange && validRate ? (
            <p className="mt-2 break-words text-lg font-bold tabular-nums text-slate-800">
              {exchange.unit} {exchange.currency}
              {" = "}
              {formatNumber(exchange.price)}원
            </p>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
              <CircleAlert size={17} />
              해당 통화의 환율 데이터가 없습니다.
            </div>
          )}

        </div>

      </div>

      {/* 계산 기준 */}
      {validRate && (
        <div className="mt-5 rounded-xl bg-slate-50 p-4">

          <h3 className="text-sm font-semibold text-slate-700">
            환율 계산 기준
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="rounded-lg border border-slate-100 bg-white p-4">

              <p className="text-xs text-slate-500">
                외화 1단위 기준
              </p>

              <p className="mt-2 break-words font-bold tabular-nums text-slate-800">
                1 {selectedCurrency}
                {" = "}
                {formatNumber(rate)}원
              </p>

            </div>

            <div className="rounded-lg border border-slate-100 bg-white p-4">

              <p className="text-xs text-slate-500">
                계산 방식
              </p>

              <p className="mt-2 text-sm font-semibold text-slate-800">
                {reverse
                  ? "입력 금액 × 단위 환율"
                  : "입력 금액 ÷ 단위 환율"}
              </p>

            </div>

          </div>

        </div>
      )}

      {/* 일본 엔화 계산 안내 */}
      {selectedCurrency === "JPY" && (
        <div className="mt-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm leading-relaxed text-rose-700">

          <Info
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p>
            일본 엔화의 시세는 100엔 기준입니다.
            환율 계산기에서는 이를 1엔 기준 환율로
            변환하여 계산합니다.
          </p>

        </div>
      )}

      {/* 이용 안내 */}
      <div className="mt-6 flex items-start gap-3 border-t border-slate-100 pt-5">

        <Info
          size={17}
          className="mt-0.5 shrink-0 text-slate-400"
        />

        <div className="space-y-2 text-xs leading-relaxed text-slate-500">

          <p>
            데이터 출처: Yahoo Finance
          </p>

          <p>
            환율 계산 결과는 수신한 환율을 기준으로
            계산한 참고용 금액입니다.
          </p>

          <p>
            실제 은행 환전 시 수수료 및 적용 환율에
            따라 차이가 발생할 수 있습니다.
          </p>

        </div>

      </div>

    </section>
  );
}
