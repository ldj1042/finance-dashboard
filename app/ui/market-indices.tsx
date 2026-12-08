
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
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  RefreshCw,
  Globe,
  Landmark,
  Database,
  Minus,
} from "lucide-react";

type MarketIndex = {
  symbol: string;
  name: string;
  region: string;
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

// 시장 지수별 디자인 설정
const indexNames = [
  {
    symbol: "^KS11",
    name: "코스피",
    label: "K",
    color: "#2563eb",
    iconClass: "bg-blue-50 text-blue-600",
    activeClass: "bg-blue-600 text-white",
  },
  {
    symbol: "^KQ11",
    name: "코스닥",
    label: "Q",
    color: "#7c3aed",
    iconClass: "bg-violet-50 text-violet-600",
    activeClass: "bg-violet-600 text-white",
  },
  {
    symbol: "^IXIC",
    name: "나스닥",
    label: "N",
    color: "#0891b2",
    iconClass: "bg-cyan-50 text-cyan-600",
    activeClass: "bg-cyan-600 text-white",
  },
  {
    symbol: "^GSPC",
    name: "S&P 500",
    label: "S",
    color: "#16a34a",
    iconClass: "bg-green-50 text-green-600",
    activeClass: "bg-green-600 text-white",
  },
  {
    symbol: "^DJI",
    name: "다우존스",
    label: "D",
    color: "#ea580c",
    iconClass: "bg-orange-50 text-orange-600",
    activeClass: "bg-orange-600 text-white",
  },
];

// 지수 표시
function formatPrice(price: number | null) {
  if (
    price === null ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return "-";
  }

  return price.toLocaleString("ko-KR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPoints(price: number | null) {
  const formatted = formatPrice(price);

  return formatted === "-"
    ? "-"
    : `${formatted} pt`;
}

// 한국 시간 표시
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
}

// 시장 지수 카드
function IndexCard({ index }: { index: MarketIndex }) {
  const info = indexNames.find(
    (item) => item.symbol === index.symbol
  );

  const rate = index.changeRate;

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

      {/* 시장 지수 이름 */}
      <div className="flex items-center gap-3">

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${
            info?.iconClass ??
            "bg-slate-100 text-slate-600"
          }`}
        >
          {info?.label ?? "I"}
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {index.name}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {index.symbol}
          </p>
        </div>

      </div>

      {/* 현재 시장 지수 */}
      <p className="mt-6 text-sm text-slate-500">
        현재 지수
      </p>

      <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
        {formatPoints(index.price)}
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
            {formatPoints(index.high)}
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
            {formatPoints(index.low)}
          </span>

        </div>

      </div>

      {/* 시세 기준 시간 */}
      <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">

        <Clock size={14} className="shrink-0" />

        <span>
          {index.marketTime
            ? formatTime(index.marketTime * 1000)
            : "-"}
        </span>

      </div>

    </div>
  );
}

export default function MarketIndices() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState("");

  const [selectedSymbol, setSelectedSymbol] =
    useState("^KS11");

  const [history, setHistory] = useState<History[]>([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState("");
  const [chartUpdated, setChartUpdated] = useState("");

  const selectedIndex =
    indexNames.find(
      (item) => item.symbol === selectedSymbol
    ) ?? indexNames[0];

  // 시장 지수 데이터 수집
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchIndices() {
      try {
        const response = await fetch("/api/indices", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("API 요청 실패");
        }

        const data = await response.json();

        if (!active) return;

        setIndices(data.indices);
        setFailed(data.failed ?? []);
        setLastUpdated(formatTime(Date.now()));
        setError("");

      } catch {
        if (!active || controller.signal.aborted) return;

        setError(
          "시장 지수 데이터를 가져오지 못했습니다."
        );

      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(fetchIndices, 60000);
        }
      }
    }

    fetchIndices();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // 시장 지수 그래프 데이터 수집
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchHistory() {
      try {
        const response = await fetch(
          `/api/indices/history?symbol=${encodeURIComponent(selectedSymbol)}`,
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

        // 유효하지 않은 지수 데이터 제외
        const validHistory: History[] =
          data.history.filter(
            (item: History) =>
              typeof item.price === "number" &&
              Number.isFinite(item.price) &&
              item.price > 0
          );

        setHistory(validHistory);
        setChartError("");
        setChartUpdated(formatTime(Date.now()));

      } catch {
        if (!active || controller.signal.aborted) return;

        setChartError(
          "시장 지수 그래프를 가져오지 못했습니다."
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

  // 그래프 시장 지수 변경
  function selectIndex(symbol: string) {
    if (symbol === selectedSymbol) return;

    setHistory([]);
    setChartLoading(true);
    setChartError("");
    setChartUpdated("");
    setSelectedSymbol(symbol);
  }

  // 국내 및 미국 시장 지수 분류
  const koreanIndices = indices.filter(
    (index) => index.region === "KR"
  );

  const americanIndices = indices.filter(
    (index) => index.region === "US"
  );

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
        ? "일부 지수 수신 실패"
        : "데이터 수신 정상";

  return (
    <section className="my-10">

      {/* 시장 지수 영역 제목 */}
      <div className="mb-5 flex items-center gap-3">

        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          <ChartNoAxesCombined size={24} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            주요 시장 지수
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            GLOBAL MARKET INDICES
          </p>
        </div>

      </div>

      {/* 시장 지수 데이터 수집 현황 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Database size={22} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                시장 지수 수집 현황
              </h3>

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
              수신한 시장 지수
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {indices.length} / 5개
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              국내 시장 지수
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {koreanIndices.length} / 2개
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              미국 시장 지수
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {americanIndices.length} / 3개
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

      </div>

      {/* 로딩 및 오류 안내 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-5 text-sm text-slate-500">
          <RefreshCw
            size={18}
            className="animate-spin text-blue-600"
          />
          시장 지수 데이터를 불러오는 중입니다...
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          {indices.length > 0 &&
            " 이전 데이터를 표시합니다."}
        </div>
      )}

      {!error && failed.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          일부 지수 수신 실패: {failed.join(", ")}
        </div>
      )}

      {/* 국내 시장 지수 */}
      <div className="mt-8">

        <div className="mb-4 flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Landmark size={21} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              국내 시장 지수
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              KOREA INDICES
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {koreanIndices.map((index) => (
            <IndexCard
              key={index.symbol}
              index={index}
            />
          ))}
        </div>

      </div>

      {/* 미국 시장 지수 */}
      <div className="mt-8">

        <div className="mb-4 flex items-center gap-3">

          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Globe size={21} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              미국 시장 지수
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              US INDICES
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {americanIndices.map((index) => (
            <IndexCard
              key={index.symbol}
              index={index}
            />
          ))}
        </div>

      </div>

      {/* 시장 지수 변화 그래프 */}
      <div className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
              MARKET INDEX TREND
            </p>

            <h2 className="text-xl font-bold text-slate-900">
              시장 지수 변화 추이
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              최근 1개월 일봉 지수
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ChartNoAxesCombined size={24} />
          </div>

        </div>

        {/* 시장 지수 선택 버튼 */}
        <div className="mt-6 flex flex-wrap gap-2">

          {indexNames.map((index) => (
            <button
              key={index.symbol}
              type="button"
              aria-pressed={
                selectedSymbol === index.symbol
              }
              onClick={() => selectIndex(index.symbol)}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                selectedSymbol === index.symbol
                  ? `${index.activeClass} shadow-sm`
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {index.name}
            </button>
          ))}

        </div>

        {/* 시장 지수 요약 */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity size={17} />
              최근 일봉 지수
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-slate-900">
              {formatPoints(latestPrice)}
            </p>

          </div>

          <div className="rounded-xl bg-red-50 p-4">

            <div className="flex items-center gap-2 text-sm text-red-500">
              <TrendingUp size={17} />
              구간 최고 종가 지수
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-red-600">
              {formatPoints(highestPrice)}
            </p>

          </div>

          <div className="rounded-xl bg-blue-50 p-4">

            <div className="flex items-center gap-2 text-sm text-blue-500">
              <TrendingDown size={17} />
              구간 최저 종가 지수
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-blue-600">
              {formatPoints(lowestPrice)}
            </p>

          </div>

        </div>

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
              표시할 그래프 데이터가 없습니다.
            </div>
          )}

        {/* 시장 지수 영역 그래프 */}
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
                    id="marketIndexGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="0%"
                      stopColor={selectedIndex.color}
                      stopOpacity={0.28}
                    />

                    <stop
                      offset="100%"
                      stopColor={selectedIndex.color}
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
                  width={80}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    Number(value).toLocaleString("ko-KR")
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    formatPoints(Number(value)),
                    "시장 지수",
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
                    color: selectedIndex.color,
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
                  stroke={selectedIndex.color}
                  strokeWidth={2.5}
                  fill="url(#marketIndexGradient)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: selectedIndex.color,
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
                  backgroundColor: selectedIndex.color,
                }}
              />

              <span className="text-sm font-semibold text-slate-700">
                {selectedIndex.name} 지수
              </span>

            </div>

            <span className="text-xs text-slate-500">
              수신한 유효 일봉: {history.length}개
            </span>

          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            최근 1개월 동안의 일봉 지수를 표시합니다.
            구간 최고·최저 종가 지수는 수신한 유효
            일봉 데이터를 기준으로 계산합니다.
            거래 중인 일봉의 지수는 변동될 수 있습니다.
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

        <p className="mt-4 text-xs text-slate-400">
          데이터 출처: Yahoo Finance
        </p>

      </div>

      {/* 데이터 출처 및 안내 */}
      <div className="mt-5 space-y-1 text-xs leading-relaxed text-slate-500">

        <p>데이터 출처: Yahoo Finance</p>

        <p>시장별 거래시간 및 시세 기준은 서로 다를 수 있습니다.</p>

        <p>일부 시세는 지연될 수 있습니다.</p>

        <p>유효하지 않은 지수 데이터는 -로 표시합니다.</p>

      </div>

    </section>
  );
}
