
"use client";

import { useEffect, useState } from "react";

import ExchangeCalculator from "../ui/exchange-calculator";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Clock,
  RefreshCw,
  Database,
  Globe,
  Activity,
  Minus,
  Info,
  ChartNoAxesCombined,
} from "lucide-react";

type Exchange = {
  symbol: string;
  name: string;
  currency: string;
  flag: string;
  unit: number;
  price: number;
  changeRate: number | null;
  high: number | null;
  low: number | null;
  marketTime: number | null;
};

type History = {
  date: string;
  price: number;
};

// 통화별 디자인 설정
const currencies = [
  {
    symbol: "USDKRW=X",
    name: "미국 달러",
    currency: "USD",
    unit: 1,
    color: "#2563eb",
    activeClass: "bg-blue-600 text-white",
  },
  {
    symbol: "JPYKRW=X",
    name: "일본 엔",
    currency: "JPY",
    unit: 100,
    color: "#e11d48",
    activeClass: "bg-rose-600 text-white",
  },
  {
    symbol: "EURKRW=X",
    name: "유럽 유로",
    currency: "EUR",
    unit: 1,
    color: "#7c3aed",
    activeClass: "bg-violet-600 text-white",
  },
  {
    symbol: "CNYKRW=X",
    name: "중국 위안",
    currency: "CNY",
    unit: 1,
    color: "#ea580c",
    activeClass: "bg-orange-600 text-white",
  },
  {
    symbol: "GBPKRW=X",
    name: "영국 파운드",
    currency: "GBP",
    unit: 1,
    color: "#0891b2",
    activeClass: "bg-cyan-600 text-white",
  },
];

// 별 모양 SVG
const starPath =
  "M0 -5 L1.18 -1.62 L4.76 -1.55 L1.9 0.62 L2.94 4.05 L0 2 L-2.94 4.05 L-1.9 0.62 L-4.76 -1.55 L-1.18 -1.62 Z";

// 국기 SVG 컴포넌트
function CurrencyFlag({
  currency,
  className = "h-9 w-12",
}: {
  currency: string;
  className?: string;
}) {
  return (
    <div
      className={`shrink-0 overflow-hidden rounded-md border border-slate-200 shadow-sm ${className}`}
      role="img"
      aria-label={`${currency} 국기`}
    >
      <svg
        viewBox="0 0 60 40"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {/* 미국 */}
        {currency === "USD" && (
          <>
            <rect
              width="60"
              height="40"
              fill="#ffffff"
            />

            {Array.from({ length: 7 }, (_, i) => (
              <rect
                key={i}
                x="0"
                y={(i * 80) / 13}
                width="60"
                height={40 / 13}
                fill="#b22234"
              />
            ))}

            <rect
              width="26"
              height={280 / 13}
              fill="#3c3b6e"
            />

            {Array.from({ length: 9 }, (_, row) =>
              Array.from(
                { length: row % 2 === 0 ? 6 : 5 },
                (_, col) => (
                  <path
                    key={`${row}-${col}`}
                    d={starPath}
                    transform={`translate(${
                      2.4 +
                      col * 4.2 +
                      (row % 2) * 2.1
                    }, ${2 + row * 2.2}) scale(0.18)`}
                    fill="#ffffff"
                  />
                )
              )
            )}
          </>
        )}

        {/* 일본 */}
        {currency === "JPY" && (
          <>
            <rect
              width="60"
              height="40"
              fill="#ffffff"
            />

            <circle
              cx="30"
              cy="20"
              r="12"
              fill="#bc002d"
            />
          </>
        )}

        {/* 유럽연합 */}
        {currency === "EUR" && (
          <>
            <rect
              width="60"
              height="40"
              fill="#003399"
            />

            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * Math.PI) / 6;

              const x = 30 + 12 * Math.sin(angle);
              const y = 20 - 12 * Math.cos(angle);

              return (
                <path
                  key={i}
                  d={starPath}
                  transform={`translate(${x.toFixed(4)}, ${y.toFixed(4)}) scale(0.45)`}
                  fill="#ffcc00"
                />
              );
            })}
          </>
        )}

        {/* 중국 */}
        {currency === "CNY" && (
          <>
            <rect
              width="60"
              height="40"
              fill="#de2910"
            />

            <path
              d={starPath}
              transform="translate(10, 10) scale(1.2)"
              fill="#ffde00"
            />

            {[
              [20, 4],
              [24, 8],
              [24, 14],
              [20, 18],
            ].map(([x, y], i) => (
              <path
                key={i}
                d={starPath}
                transform={`translate(${x}, ${y}) rotate(${(
                 (Math.atan2(10 - y, 10 - x) * 180) /
                    Math.PI +
                    90
                ).toFixed(4)}) scale(0.4)`}
            
              />
            ))}
          </>
        )}

        {/* 영국 */}
        {currency === "GBP" && (
          <>
            <rect
              width="60"
              height="40"
              fill="#012169"
            />

            <path
              d="M0 0 L60 40 M60 0 L0 40"
              stroke="#ffffff"
              strokeWidth="8"
            />

            <path
              d="M0 0 L60 40 M60 0 L0 40"
              stroke="#c8102e"
              strokeWidth="3"
            />

            <path
              d="M30 0 V40 M0 20 H60"
              stroke="#ffffff"
              strokeWidth="12"
            />

            <path
              d="M30 0 V40 M0 20 H60"
              stroke="#c8102e"
              strokeWidth="7"
            />
          </>
        )}

        {!currencies.some(
          (item) => item.currency === currency
        ) && (
          <>
            <rect
              width="60"
              height="40"
              fill="#e2e8f0"
            />

            <text
              x="30"
              y="25"
              textAnchor="middle"
              fontSize="13"
              fill="#475569"
            >
              {currency}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

// 환율 표시
function formatPrice(price: number | null) {
  if (
    price === null ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return "-";
  }

  return (
    price.toLocaleString("ko-KR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "원"
  );
}

// 한국 시간 표시
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
}

// 환율 카드
function ExchangeCard({
  exchange,
}: {
  exchange: Exchange;
}) {
  const rate = exchange.changeRate;

  const rateColor =
    rate === null
      ? "text-slate-500"
      : rate > 0
        ? "text-red-600"
        : rate < 0
          ? "text-blue-600"
          : "text-slate-500";

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">

      {/* 통화 이름 및 국기 */}
      <div className="flex items-center gap-4">

        <CurrencyFlag
          currency={exchange.currency}
          className="h-10 w-14"
        />

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {exchange.name}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {exchange.currency} / KRW
          </p>
        </div>

      </div>

      {/* 현재 환율 */}
      <p className="mt-6 text-sm text-slate-500">
        현재 환율 · {exchange.unit} {exchange.currency} 기준
      </p>

      <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums text-slate-900">
        {formatPrice(exchange.price)}
      </p>

      {/* 등락률 */}
      <div className="mt-3 flex flex-wrap items-center gap-2">

        <div
          className={`flex items-center gap-1 text-sm font-bold ${rateColor}`}
        >
          {rate !== null && rate > 0 ? (
            <TrendingUp size={17} />
          ) : rate !== null && rate < 0 ? (
            <TrendingDown size={17} />
          ) : (
            <Minus size={17} />
          )}

          {rate === null
            ? "-"
            : `${rate > 0 ? "+" : ""}${rate.toFixed(2)}%`}
        </div>

        <span className="text-xs text-slate-400">
          전일 대비
        </span>

      </div>

      {/* 고가 및 저가 */}
      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm">

        <div className="flex items-center justify-between gap-2">

          <div className="flex items-center gap-2 text-slate-500">
            <TrendingUp
              size={16}
              className="text-red-500"
            />
            고가
          </div>

          <span className="font-semibold tabular-nums text-red-600">
            {formatPrice(exchange.high)}
          </span>

        </div>

        <div className="flex items-center justify-between gap-2">

          <div className="flex items-center gap-2 text-slate-500">
            <TrendingDown
              size={16}
              className="text-blue-500"
            />
            저가
          </div>

          <span className="font-semibold tabular-nums text-blue-600">
            {formatPrice(exchange.low)}
          </span>

        </div>

      </div>

      {/* 시세 기준 시간 */}
      <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">

        <Clock size={14} className="shrink-0" />

        <span>
          {exchange.marketTime
            ? formatTime(exchange.marketTime * 1000)
            : "-"}
        </span>

      </div>

    </div>
  );
}

export default function ExchangePage() {
  const [exchanges, setExchanges] =
    useState<Exchange[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState("");

  const [selectedSymbol, setSelectedSymbol] =
    useState("USDKRW=X");

  const [history, setHistory] = useState<History[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState("");
  const [chartUpdated, setChartUpdated] = useState("");

  const [chartSource, setChartSource] =
    useState("Yahoo Finance");

  const selectedCurrency =
    currencies.find(
      (currency) => currency.symbol === selectedSymbol
    ) ?? currencies[0];

  // 환율 데이터 수집 및 자동 갱신
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchExchanges() {
      try {
        const response = await fetch("/api/exchange", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("환율 API 요청 실패");
        }

        const data = await response.json();

        if (!active) return;

        setExchanges(data.exchanges);
        setFailed(data.failed ?? []);
        setLastUpdated(formatTime(Date.now()));
        setError("");

      } catch {
        if (!active || controller.signal.aborted) return;

        setError(
          "환율 데이터를 가져오지 못했습니다."
        );

      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(fetchExchanges, 60000);
        }
      }
    }

    fetchExchanges();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // 환율 그래프 데이터 수집 및 자동 갱신
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchHistory() {
      try {
        const response = await fetch(
          `/api/exchange/history?symbol=${encodeURIComponent(selectedSymbol)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("그래프 API 요청 실패");
        }

        const data = await response.json();

        if (!active) return;

        const validHistory: History[] =
          data.history.filter(
            (item: History) =>
              typeof item.price === "number" &&
              Number.isFinite(item.price) &&
              item.price > 0
          );

        setHistory(validHistory);
        setChartSource(data.source ?? "Yahoo Finance");
        setChartError("");
        setChartUpdated(formatTime(Date.now()));

      } catch {
        if (!active || controller.signal.aborted) return;

        setChartError(
          "환율 그래프 데이터를 가져오지 못했습니다."
        );

      } finally {
        if (active) {
          setChartLoading(false);
          timer = setTimeout(fetchHistory, 60000);
        }
      }
    }

    fetchHistory();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedSymbol]);

  // 그래프 통화 변경
  function selectCurrency(symbol: string) {
    if (symbol === selectedSymbol) return;

    setHistory([]);
    setChartLoading(true);
    setChartError("");
    setChartUpdated("");
    setChartSource("Yahoo Finance");
    setSelectedSymbol(symbol);
  }

  // 그래프 요약 데이터
  const latestPrice =
    history.length > 0
      ? history[history.length - 1].price
      : null;

  const highestPrice =
    history.length > 0
      ? Math.max(...history.map((item) => item.price))
      : null;

  const lowestPrice =
    history.length > 0
      ? Math.min(...history.map((item) => item.price))
      : null;

  // 데이터 수신 상태
  const statusColor = error
    ? "text-red-600"
    : loading
      ? "text-slate-500"
      : failed.length > 0
        ? "text-amber-600"
        : "text-green-600";

  const statusText = error
    ? "데이터 수신 오류"
    : loading
      ? "데이터 수신 중"
      : failed.length > 0
        ? "일부 통화 수신 실패"
        : "데이터 수신 정상";

  return (
    <main className="min-h-screen min-w-0 bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <div className="flex items-center gap-4">

        <div className="rounded-2xl bg-blue-600 p-4 text-white shadow-sm">
          <ArrowLeftRight size={28} />
        </div>

        <div>
          <p className="mb-1 text-xs font-semibold tracking-widest text-blue-600">
            FOREIGN EXCHANGE MARKET
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            환율 정보
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            주요 국가의 원화 기준 환율 정보를 확인합니다.
          </p>
        </div>

      </div>

      {/* 데이터 수집 현황 */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Database size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                환율 데이터 수집 현황
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Yahoo Finance
              </p>
            </div>

          </div>

          <div
            className={`flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-sm font-semibold ${statusColor}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {statusText}
          </div>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              수신한 통화
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {exchanges.length} / 5개
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              기준 통화
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              KRW
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              수신 실패
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {error ? "-" : `${failed.length}개`}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              자동 갱신
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              60초
            </p>
          </div>

        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">

          <div className="flex items-center gap-2">
            <Clock size={15} />
            마지막 수신: {lastUpdated || "-"}
          </div>

          <div className="flex items-center gap-2">
            <RefreshCw size={15} />
            요청 완료 후 60초 자동 갱신
          </div>

        </div>

      </section>

      {/* 로딩 및 오류 안내 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-5 text-sm text-slate-500">

          <RefreshCw
            size={18}
            className="animate-spin text-blue-600"
          />

          환율 데이터를 불러오는 중입니다...

        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          {exchanges.length > 0 &&
            " 이전 데이터를 표시합니다."}
        </div>
      )}

      {!error && failed.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          일부 통화 수신 실패: {failed.join(", ")}
        </div>
      )}

      {/* 주요 환율 카드 */}
      <section className="mt-8">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Globe size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              주요 환율
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              MAJOR CURRENCY RATES
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {exchanges.map((exchange) => (
            <ExchangeCard
              key={exchange.symbol}
              exchange={exchange}
            />
          ))}

        </div>

      </section>

      {/* 환율 변화 그래프 */}
      <section className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
              EXCHANGE RATE TREND
            </p>

            <h2 className="text-xl font-bold text-slate-900">
              환율 변화 추이
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              최근 1개월 일봉 환율
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ChartNoAxesCombined size={24} />
          </div>

        </div>

        {/* 통화 선택 버튼 */}
        <div className="mt-6 flex flex-wrap gap-2">

          {currencies.map((currency) => (
            <button
              key={currency.symbol}
              type="button"
              aria-pressed={
                selectedSymbol === currency.symbol
              }
              onClick={() =>
                selectCurrency(currency.symbol)
              }
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                selectedSymbol === currency.symbol
                  ? `${currency.activeClass} shadow-sm`
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <CurrencyFlag
                currency={currency.currency}
                className="h-4 w-6"
              />

              {currency.name}
            </button>
          ))}

        </div>

        {/* 환율 기준 안내 */}
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

          <CurrencyFlag
            currency={selectedCurrency.currency}
          />

          <div>
            <p className="font-semibold text-slate-800">
              {selectedCurrency.name}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {selectedCurrency.unit}{" "}
              {selectedCurrency.currency} / KRW
            </p>
          </div>

        </div>

        {/* 그래프 요약 데이터 */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity size={17} />
              최근 일봉 환율
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-slate-900">
              {formatPrice(latestPrice)}
            </p>

          </div>

          <div className="rounded-xl bg-red-50 p-4">

            <div className="flex items-center gap-2 text-sm text-red-500">
              <TrendingUp size={17} />
              구간 최고 일봉 환율
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-red-600">
              {formatPrice(highestPrice)}
            </p>

          </div>

          <div className="rounded-xl bg-blue-50 p-4">

            <div className="flex items-center gap-2 text-sm text-blue-500">
              <TrendingDown size={17} />
              구간 최저 일봉 환율
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-blue-600">
              {formatPrice(lowestPrice)}
            </p>

          </div>

        </div>

        {/* 일본 엔화 안내 */}
        {selectedSymbol === "JPYKRW=X" && (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">

            <Info size={18} className="mt-0.5 shrink-0" />

            <p>
              일본 엔화는 100엔당 원화 환율을 기준으로
              표시합니다.
            </p>

          </div>
        )}

        {/* 중국 위안화 교차 환율 안내 */}
        {selectedSymbol === "CNYKRW=X" && (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-700">

            <Info size={18} className="mt-0.5 shrink-0" />

            <p>
              중국 위안화 그래프는 달러/원 환율과
              달러/위안 환율을 이용한 교차 환율입니다.
              현재 환율 카드와 차이가 발생할 수 있습니다.
            </p>

          </div>
        )}

        {/* 그래프 로딩 */}
        {chartLoading && (
          <div className="mt-6 flex h-[280px] items-center justify-center gap-3 text-sm text-slate-500">

            <RefreshCw
              size={20}
              className="animate-spin text-blue-600"
            />

            그래프 데이터를 불러오는 중입니다...

          </div>
        )}

        {/* 그래프 오류 */}
        {chartError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {chartError}
            {history.length > 0 &&
              " 이전 데이터를 표시합니다."}
          </div>
        )}

        {!chartLoading &&
          !chartError &&
          history.length === 0 && (
            <div className="mt-6 flex h-[280px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              표시할 환율 데이터가 없습니다.
            </div>
          )}

        {/* 환율 영역 그래프 */}
        {history.length > 0 && (
          <div className="mt-8 h-[280px] w-full min-w-0 sm:h-[350px] lg:h-[380px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <AreaChart
                data={history}
                margin={{
                  top: 10,
                  right: 15,
                  left: 0,
                  bottom: 10,
                }}
              >

                <defs>

                  <linearGradient
                    id="exchangeGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="0%"
                      stopColor={selectedCurrency.color}
                      stopOpacity={0.28}
                    />

                    <stop
                      offset="100%"
                      stopColor={selectedCurrency.color}
                      stopOpacity={0.02}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickFormatter={(value) =>
                    String(value).slice(5)
                  }
                  tickLine={false}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickMargin={12}
                  minTickGap={30}
                />

                <YAxis
                  domain={["auto", "auto"]}
                  width={85}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    formatPrice(Number(value))
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    formatPrice(Number(value)),
                    "환율",
                  ]}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "12px 16px",
                    boxShadow:
                      "0 4px 12px rgba(0, 0, 0, 0.08)",
                    fontSize: "13px",
                  }}
                  labelStyle={{
                    color: "#64748b",
                    marginBottom: "8px",
                  }}
                  itemStyle={{
                    color: selectedCurrency.color,
                    fontWeight: 600,
                  }}
                  cursor={{
                    stroke: "#94a3b8",
                    strokeDasharray: "4 4",
                  }}
                />

                <Area
                  type="linear"
                  dataKey="price"
                  stroke={selectedCurrency.color}
                  strokeWidth={2.5}
                  fill="url(#exchangeGradient)"
                  dot={history.length === 1}
                  activeDot={{
                    r: 5,
                    fill: selectedCurrency.color,
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>
        )}

        {/* 그래프 설명 */}
        <div className="mt-5 rounded-xl bg-slate-50 p-4">

          <div className="flex flex-wrap items-center gap-4">

            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: selectedCurrency.color,
                }}
              />

              <span className="text-sm font-semibold text-slate-700">
                {selectedCurrency.name} 환율
              </span>

            </div>

            <span className="text-xs text-slate-500">
              수신한 유효 일봉: {history.length}개
            </span>

          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            최근 1개월 동안의 일봉 환율을 표시합니다.
            구간 최고·최저 일봉 환율은 수신한 유효
            일봉 값을 기준으로 계산합니다.
            최신 일봉은 거래 상황에 따라 변동될 수 있습니다.
          </p>

        </div>

        {/* 그래프 수신 시간 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">

          <div className="flex items-center gap-2">
            <Clock size={15} />
            마지막 수신: {chartUpdated || "-"}
          </div>

          <div className="flex items-center gap-2">
            <RefreshCw size={15} />
            요청 완료 후 60초 자동 갱신
          </div>

        </div>

        {history.length > 0 && (
          <p className="mt-4 text-xs text-slate-400">
            그래프 데이터 출처: {chartSource}
          </p>
        )}

      </section>

      {/* 기존 환율 계산기 */}
      <ExchangeCalculator exchanges={exchanges} />

      {error && exchanges.length > 0 && (
        <p className="mt-2 text-sm text-amber-600">
          환율 수신 오류로 마지막으로 수신한 환율을
          사용하여 계산하고 있습니다.
        </p>
      )}

      {/* 데이터 출처 및 안내 */}
      <div className="mt-8 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">

        <Info
          size={19}
          className="mt-0.5 shrink-0 text-slate-400"
        />

        <div className="space-y-2 text-xs leading-relaxed text-slate-500">

          <p className="text-sm font-semibold text-slate-700">
            환율 데이터 이용 안내
          </p>

          <p>데이터 출처: Yahoo Finance</p>

          <p>
            일본 엔화는 100엔 기준으로 표시됩니다.
          </p>

          <p>
            실제 은행 환전 환율과 차이가 있을 수 있습니다.
          </p>

          <p>
            시세는 지연될 수 있으며 시세 기준 시간은
            한국 시간입니다.
          </p>

          <p>
            유효하지 않은 환율 데이터는 -로 표시합니다.
          </p>

        </div>

      </div>

    </main>
  );
}
