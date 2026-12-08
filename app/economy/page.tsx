
"use client";

import { useEffect, useState } from "react";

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
  Landmark,
  Coins,
  Layers,
  Fuel,
  Droplets,
  DollarSign,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  RefreshCw,
  ChartNoAxesCombined,
  Database,
  CircleCheck,
  CircleAlert,
  Info,
  Globe,
  Package,
} from "lucide-react";

type Economy = {
  symbol: string;
  name: string;
  category: string;
  unit: string;
  description: string;
  price: number | null;
  changeRate: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
  yearHigh: number | null;
  yearLow: number | null;
  marketTime: number | null;
};

type History = {
  date: string;
  price: number;
};

// 경제지표별 디자인 설정
const indicators = [
  {
    symbol: "GC=F",
    name: "국제 금",
    unit: "USD/oz",
    icon: Coins,
    color: "#ca8a04",
    background: "bg-yellow-50",
    textColor: "text-yellow-600",
  },
  {
    symbol: "SI=F",
    name: "국제 은",
    unit: "USD/oz",
    icon: Layers,
    color: "#64748b",
    background: "bg-slate-100",
    textColor: "text-slate-600",
  },
  {
    symbol: "CL=F",
    name: "WTI",
    unit: "USD/bbl",
    icon: Fuel,
    color: "#ea580c",
    background: "bg-orange-50",
    textColor: "text-orange-600",
  },
  {
    symbol: "BZ=F",
    name: "브렌트유",
    unit: "USD/bbl",
    icon: Droplets,
    color: "#92400e",
    background: "bg-amber-50",
    textColor: "text-amber-800",
  },
  {
    symbol: "^TNX",
    name: "미국 국채금리",
    unit: "%",
    icon: Landmark,
    color: "#2563eb",
    background: "bg-blue-50",
    textColor: "text-blue-600",
  },
  {
    symbol: "DX-Y.NYB",
    name: "달러 인덱스",
    unit: "pt",
    icon: DollarSign,
    color: "#16a34a",
    background: "bg-green-50",
    textColor: "text-green-600",
  },
  {
    symbol: "^VIX",
    name: "VIX",
    unit: "pt",
    icon: Activity,
    color: "#7c3aed",
    background: "bg-violet-50",
    textColor: "text-violet-600",
  },
];

// 가격 및 단위 표시
function formatPrice(
  price: number | null,
  unit: string
) {
  if (
    price === null ||
    !Number.isFinite(price)
  ) {
    return "-";
  }

  const formatted = price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  });

  if (unit.startsWith("USD")) {
    return `$${formatted}`;
  }

  if (unit === "%") {
    return `${formatted}%`;
  }

  return `${formatted} ${unit}`;
}

// 한국 시간 변환
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
}

// 경제지표 디자인 정보
function getIndicatorStyle(symbol: string) {
  return (
    indicators.find(
      (item) => item.symbol === symbol
    ) ?? indicators[0]
  );
}

// 경제지표 카드
function EconomyCard({
  indicator,
}: {
  indicator: Economy;
}) {
  const style = getIndicatorStyle(
    indicator.symbol
  );

  const Icon = style.icon;

  const rate = indicator.changeRate;

  const validRate =
    rate !== null && Number.isFinite(rate);

  const rateColor = !validRate
    ? "text-slate-500"
    : rate > 0
      ? "text-red-600"
      : rate < 0
        ? "text-blue-600"
        : "text-slate-500";

  const RateIcon = !validRate
    ? Minus
    : rate > 0
      ? TrendingUp
      : rate < 0
        ? TrendingDown
        : Minus;

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6">

      {/* 경제지표 제목 */}
      <div className="flex items-start gap-3">

        <div
          className={`shrink-0 rounded-xl p-3 ${style.background} ${style.textColor}`}
        >
          <Icon size={25} />
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-lg font-bold text-slate-900">
            {indicator.name}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {indicator.symbol} · {indicator.unit}
          </p>
        </div>

      </div>

      {/* 현재 시세 */}
      <div className="mt-6">

        <p className="text-sm text-slate-500">
          현재 시세
        </p>

        <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
          {formatPrice(
            indicator.price,
            indicator.unit
          )}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">

          <span
            className={`flex items-center gap-1 text-sm font-bold ${rateColor}`}
          >
            <RateIcon size={17} />

            {validRate
              ? `${rate > 0 ? "+" : ""}${rate.toFixed(2)}%`
              : "-"}
          </span>

          <span className="text-xs text-slate-400">
            {validRate
              ? "전일 대비"
              : "등락률 정보 없음"}
          </span>

        </div>

      </div>

      {/* 당일 고가 및 저가 */}
      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm">

        <div className="flex items-center justify-between gap-2">

          <span className="flex items-center gap-2 text-slate-500">
            <TrendingUp
              size={16}
              className="text-red-500"
            />
            당일 고가
          </span>

          <span className="text-right font-semibold tabular-nums text-red-600">
            {formatPrice(
              indicator.high,
              indicator.unit
            )}
          </span>

        </div>

        <div className="flex items-center justify-between gap-2">

          <span className="flex items-center gap-2 text-slate-500">
            <TrendingDown
              size={16}
              className="text-blue-500"
            />
            당일 저가
          </span>

          <span className="text-right font-semibold tabular-nums text-blue-600">
            {formatPrice(
              indicator.low,
              indicator.unit
            )}
          </span>

        </div>

      </div>

      {/* 52주 가격 범위 */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4">

        <p className="mb-3 text-xs font-semibold text-slate-500">
          52주 가격 범위
        </p>

        <div className="space-y-3 text-sm">

          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-500">
              52주 최고
            </span>

            <span className="font-semibold tabular-nums text-slate-800">
              {formatPrice(
                indicator.yearHigh,
                indicator.unit
              )}
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-slate-500">
              52주 최저
            </span>

            <span className="font-semibold tabular-nums text-slate-800">
              {formatPrice(
                indicator.yearLow,
                indicator.unit
              )}
            </span>
          </div>

        </div>

      </div>

      {/* 원자재 거래량 */}
      {indicator.category === "commodity" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">

          <span className="flex items-center gap-2 text-slate-500">
            <Database size={15} />
            거래량
          </span>

          <span className="font-semibold tabular-nums text-slate-800">
            {indicator.volume !== null &&
            Number.isFinite(indicator.volume)
              ? indicator.volume.toLocaleString(
                  "ko-KR"
                )
              : "-"}
          </span>

        </div>
      )}

      {/* 지표 설명 */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-100 bg-white p-3">

        <Info
          size={16}
          className="mt-0.5 shrink-0 text-slate-400"
        />

        <p className="text-xs leading-relaxed text-slate-500">
          {indicator.description}
        </p>

      </div>

      {/* 시세 기준 시간 */}
      <div className="mt-auto pt-4">

        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-xs text-slate-500">

          <Clock
            size={15}
            className="shrink-0"
          />

          <span>
            {indicator.marketTime !== null
              ? formatTime(
                  indicator.marketTime * 1000
                )
              : "-"}
          </span>

        </div>

      </div>

    </article>
  );
}

export default function EconomyPage() {
  // 경제지표 카드 상태
  const [economy, setEconomy] =
    useState<Economy[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [failed, setFailed] =
    useState<string[]>([]);

  const [lastUpdated, setLastUpdated] =
    useState("");

  // 경제지표 그래프 상태
  const [selectedSymbol, setSelectedSymbol] =
    useState("GC=F");

  const [history, setHistory] =
    useState<History[]>([]);

  const [chartLoading, setChartLoading] =
    useState(true);

  const [chartError, setChartError] =
    useState("");

  const [chartUpdated, setChartUpdated] =
    useState("");

  const selectedIndicator =
    getIndicatorStyle(selectedSymbol);

  const SelectedIcon = selectedIndicator.icon;

  // 경제지표 카드 데이터 수집
  useEffect(() => {
    let active = true;

    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchEconomy() {
      try {
        const response = await fetch(
          "/api/economy",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "경제지표 API 요청 실패"
          );
        }

        const data = await response.json();

        if (!active) return;

        setEconomy(data.economy);
        setFailed(data.failed ?? []);
        setLastUpdated(formatTime(Date.now()));
        setError("");
      } catch {
        if (!active) return;

        setError(
          "경제지표 데이터를 가져오지 못했습니다."
        );
      } finally {
        if (active) {
          setLoading(false);

          timer = setTimeout(
            fetchEconomy,
            60000
          );
        }
      }
    }

    fetchEconomy();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // 경제지표 그래프 데이터 수집
  useEffect(() => {
    let active = true;

    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchHistory() {
      try {
        const response = await fetch(
          `/api/economy/history?symbol=${encodeURIComponent(selectedSymbol)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "경제지표 그래프 API 요청 실패"
          );
        }

        const data = await response.json();

        if (!active) return;

        // 유효한 일봉 데이터만 사용
        const validHistory: History[] =
          data.history
            .filter(
              (item: History) =>
                typeof item.date === "string" &&
                typeof item.price === "number" &&
                Number.isFinite(item.price)
            )
            .sort(
              (a: History, b: History) =>
                a.date.localeCompare(b.date)
            );

        setHistory(validHistory);
        setChartUpdated(formatTime(Date.now()));
        setChartError("");
      } catch {
        if (!active) return;

        setChartError(
          "경제지표 그래프 데이터를 가져오지 못했습니다."
        );
      } finally {
        if (active) {
          setChartLoading(false);

          timer = setTimeout(
            fetchHistory,
            60000
          );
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

  // 그래프 지표 선택
  function selectIndicator(symbol: string) {
    if (symbol === selectedSymbol) return;

    setHistory([]);
    setChartLoading(true);
    setChartError("");
    setChartUpdated("");
    setSelectedSymbol(symbol);
  }

  // 원자재 및 금융지표 분류
  const commodities = economy.filter(
    (item) => item.category === "commodity"
  );

  const financials = economy.filter(
    (item) => item.category === "financial"
  );

  // 그래프 요약 데이터
  const latestPrice =
    history.length > 0
      ? history[history.length - 1].price
      : null;

  const highestPrice =
    history.length > 0
      ? Math.max(
          ...history.map((item) => item.price)
        )
      : null;

  const lowestPrice =
    history.length > 0
      ? Math.min(
          ...history.map((item) => item.price)
        )
      : null;

  // 수신 상태
  const statusText = error
    ? "데이터 수신 오류"
    : loading
      ? "데이터 수신 중"
      : failed.length > 0
        ? "일부 데이터 수신 실패"
        : "데이터 수신 정상";

  const statusColor = error
    ? "bg-red-50 text-red-600"
    : loading
      ? "bg-slate-100 text-slate-500"
      : failed.length > 0
        ? "bg-amber-50 text-amber-600"
        : "bg-green-50 text-green-600";

  const StatusIcon = error || failed.length > 0
    ? CircleAlert
    : loading
      ? RefreshCw
      : CircleCheck;

  return (
    <main className="min-h-screen min-w-0 bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <div className="flex items-start gap-4">

        <div className="shrink-0 rounded-2xl bg-blue-600 p-3.5 text-white shadow-sm">
          <Landmark size={28} />
        </div>

        <div>

          <p className="mb-1 text-xs font-bold tracking-widest text-blue-600">
            ECONOMIC INDICATORS
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            경제지표
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            글로벌 금융시장에 영향을 미치는 주요
            원자재 및 금융지표를 확인합니다.
          </p>

        </div>

      </div>

      {/* 데이터 수신 상태 */}
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Database size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                데이터 수집 현황
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                MARKET DATA STATUS
              </p>
            </div>

          </div>

          <span
            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${statusColor}`}
          >
            <StatusIcon
              size={15}
              className={
                loading ? "animate-spin" : ""
              }
            />
            {statusText}
          </span>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Database size={15} />
              수신한 경제지표
            </p>

            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {economy.length}

              <span className="ml-1 text-sm font-medium text-slate-400">
                / {indicators.length}
              </span>
            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">

              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (economy.length /
                      indicators.length) *
                      100
                  )}%`,
                }}
              />

            </div>

          </div>

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Clock size={15} />
              마지막 수신 시간
            </p>

            <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-800">
              {lastUpdated || "수신 대기 중"}
            </p>

          </div>

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="flex items-center gap-2 text-xs text-slate-500">
              <RefreshCw size={15} />
              자동 갱신 주기
            </p>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              60초
            </p>

            <p className="mt-1 text-xs text-slate-400">
              요청 완료 후 자동 갱신
            </p>

          </div>

        </div>

      </section>

      {/* 데이터 수집 안내 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-5 text-sm text-slate-500">

          <RefreshCw
            size={18}
            className="animate-spin"
          />

          경제지표 데이터를 불러오는 중입니다...

        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">

          <CircleAlert
            size={18}
            className="shrink-0"
          />

          <p>
            {error}
            {economy.length > 0 &&
              " 이전 데이터를 표시합니다."}
          </p>

        </div>
      )}

      {!error && failed.length > 0 && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-700">

          <CircleAlert
            size={18}
            className="shrink-0"
          />

          <p>
            일부 경제지표 수신 실패:{" "}
            {failed.join(", ")}
          </p>

        </div>
      )}

      {/* 주요 원자재 */}
      <section className="mt-9">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <Package size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              주요 원자재
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              GLOBAL COMMODITIES
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-4">

          {commodities.map((indicator) => (
            <EconomyCard
              key={indicator.symbol}
              indicator={indicator}
            />
          ))}

        </div>

      </section>

      {/* 주요 금융지표 */}
      <section className="mt-9">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Globe size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              주요 금융지표
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              FINANCIAL INDICATORS
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {financials.map((indicator) => (
            <EconomyCard
              key={indicator.symbol}
              indicator={indicator}
            />
          ))}

        </div>

      </section>

      {/* 경제지표 변화 그래프 */}
      <section className="mt-9 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        {/* 그래프 제목 */}
        <div className="flex items-start justify-between gap-3">

          <div>

            <p className="mb-2 text-xs font-bold tracking-widest text-blue-600">
              ECONOMIC INDICATOR TREND
            </p>

            <h2 className="text-xl font-bold text-slate-900">
              경제지표 변화 추이
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              최근 1개월 일봉 데이터
            </p>

          </div>

          <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
            <ChartNoAxesCombined size={24} />
          </div>

        </div>

        {/* 경제지표 선택 버튼 */}
        <div className="mt-6 flex flex-wrap gap-2">

          {indicators.map((indicator) => {
            const Icon = indicator.icon;

            const selected =
              selectedSymbol === indicator.symbol;

            return (
              <button
                key={indicator.symbol}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  selectIndicator(indicator.symbol)
                }
                style={
                  selected
                    ? {
                        backgroundColor:
                          indicator.color,
                      }
                    : undefined
                }
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  selected
                    ? "text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon size={16} />
                {indicator.name}
              </button>
            );
          })}

        </div>

        {/* 선택된 경제지표 */}
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

          <div
            className={`rounded-xl p-3 ${selectedIndicator.background} ${selectedIndicator.textColor}`}
          >
            <SelectedIcon size={24} />
          </div>

          <div>

            <h3 className="font-bold text-slate-900">
              {selectedIndicator.name}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {selectedIndicator.symbol}
              {" · "}
              {selectedIndicator.unit}
            </p>

          </div>

        </div>

        {/* 그래프 요약 카드 */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="flex items-center gap-2 text-sm text-slate-500">
              <Activity size={17} />
              최근 일봉 값
            </p>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-slate-900">
              {formatPrice(
                latestPrice,
                selectedIndicator.unit
              )}
            </p>

          </div>

          <div className="rounded-xl bg-red-50 p-4">

            <p className="flex items-center gap-2 text-sm text-red-500">
              <TrendingUp size={17} />
              구간 최고 일봉 값
            </p>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-red-600">
              {formatPrice(
                highestPrice,
                selectedIndicator.unit
              )}
            </p>

          </div>

          <div className="rounded-xl bg-blue-50 p-4">

            <p className="flex items-center gap-2 text-sm text-blue-500">
              <TrendingDown size={17} />
              구간 최저 일봉 값
            </p>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-blue-600">
              {formatPrice(
                lowestPrice,
                selectedIndicator.unit
              )}
            </p>

          </div>

        </div>

        {/* 그래프 로딩 상태 */}
        {chartLoading && (
          <div className="flex h-[320px] items-center justify-center gap-3 text-sm text-slate-500">

            <RefreshCw
              size={20}
              className="animate-spin"
            />

            그래프 데이터를 불러오는 중입니다...

          </div>
        )}

        {/* 그래프 오류 상태 */}
        {chartError && (
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600">

            <CircleAlert
              size={18}
              className="shrink-0"
            />

            <p>
              {chartError}

              {history.length > 0 &&
                " 이전 데이터를 표시합니다."}
            </p>

          </div>
        )}

        {/* 그래프 데이터 없음 */}
        {!chartLoading &&
          !chartError &&
          history.length === 0 && (
            <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
              표시할 경제지표 데이터가 없습니다.
            </div>
          )}

        {/* Recharts 영역 그래프 */}
        {history.length > 0 && (
          <div className="mt-7 h-[300px] w-full min-w-0 sm:h-[380px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <AreaChart
                data={history}
                margin={{
                  top: 15,
                  right: 12,
                  left: 0,
                  bottom: 10,
                }}
              >

                <defs>

                  <linearGradient
                    id="economyGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="0%"
                      stopColor={
                        selectedIndicator.color
                      }
                      stopOpacity={0.22}
                    />

                    <stop
                      offset="100%"
                      stopColor={
                        selectedIndicator.color
                      }
                      stopOpacity={0.01}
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
                  axisLine={false}
                  tickLine={false}
                  minTickGap={20}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickFormatter={(value) =>
                    String(value).slice(5)
                  }
                />

                <YAxis
                  domain={["auto", "auto"]}
                  width={78}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickFormatter={(value) =>
                    formatPrice(
                      Number(value),
                      selectedIndicator.unit
                    )
                  }
                />

                <Tooltip
                  cursor={{
                    stroke: "#94a3b8",
                    strokeDasharray: "4 4",
                  }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow:
                      "0 8px 20px rgba(15,23,42,0.08)",
                    padding: "14px",
                  }}
                  labelStyle={{
                    color: "#64748b",
                    marginBottom: "8px",
                    fontSize: "12px",
                  }}
                  itemStyle={{
                    color: selectedIndicator.color,
                    fontWeight: 600,
                    fontSize: "13px",
                  }}
                  formatter={(value) => [
                    formatPrice(
                      Number(value),
                      selectedIndicator.unit
                    ),
                    selectedIndicator.name,
                  ]}
                />

                <Area
                  type="linear"
                  dataKey="price"
                  stroke={
                    selectedIndicator.color
                  }
                  strokeWidth={2.5}
                  fill="url(#economyGradient)"
                  baseValue="dataMin"
                  dot={history.length === 1}
                  activeDot={{
                    r: 5,
                    fill:
                      selectedIndicator.color,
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

          <div className="flex flex-wrap items-center gap-3">

            <span
              className="h-3 w-3 rounded-full"
              style={{
                backgroundColor:
                  selectedIndicator.color,
              }}
            />

            <span className="text-sm font-semibold text-slate-700">
              {selectedIndicator.name}
            </span>

            <span className="text-xs text-slate-400">
              수신한 유효 일봉: {history.length}개
            </span>

          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            최근 1개월 동안의 일봉 값을 표시합니다.
            구간 최고·최저 값은 수신한 유효 일봉
            데이터를 기준으로 계산합니다.
            거래 중인 일봉 값은 변동될 수 있습니다.
          </p>

        </div>

        {/* 그래프 수신 정보 */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">

          <span className="flex items-center gap-2">
            <Clock size={15} />
            마지막 수신: {chartUpdated || "-"}
          </span>

          <span className="flex items-center gap-2">
            <RefreshCw size={15} />
            요청 완료 후 60초 자동 갱신
          </span>

        </div>

        <p className="mt-3 text-xs text-slate-400">
          그래프 데이터 출처: Yahoo Finance
        </p>

      </section>

      {/* 데이터 출처 및 이용 안내 */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
            <Info size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              데이터 이용 안내
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              DATA INFORMATION
            </p>
          </div>

        </div>

        <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-500">

          <p>
            • 데이터 출처: Yahoo Finance
          </p>

          <p>
            • 금, 은, WTI 및 브렌트유는 선물 가격입니다.
          </p>

          <p>
            • 미국 10년물 국채금리는 수익률(%)입니다.
          </p>

          <p>
            • 등락률은 전일 대비 상대적인 변화율입니다.
          </p>

          <p>
            • 시세는 지연될 수 있으며 시세 기준 시간은
            한국 시간입니다.
          </p>

          <p>
            • 그래프 날짜는 해당 시장의 현지 거래일
            기준입니다.
          </p>

          <p>
            • 당일 일봉 데이터는 거래 종료 전까지
            변동될 수 있습니다.
          </p>

          <p>
            • 본 서비스는 지능사물인터넷 기말 프로젝트로
            제작된 금융시장 모니터링 서비스입니다.
          </p>

        </div>

      </section>

    </main>
  );
}
