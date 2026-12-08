
"use client";

import { useEffect, useState } from "react";
import MarketIndices from "../ui/market-indices";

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
  ChartCandlestick,
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  RefreshCw,
  Globe,
  Landmark,
  Database,
  Apple,
  Cpu,
  Car,
  Minus,
} from "lucide-react";

type Stock = {
  symbol: string;
  name: string;
  currency: string;
  price: number | null;
  changeRate: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
  marketTime: number | null;
};

type History = {
  date: string;
  price: number;
};

// 기업별 디자인 설정
const stockNames = [
  {
    symbol: "005930.KS",
    name: "삼성전자",
    label: "S",
    color: "#2563eb",
    iconClass: "bg-blue-50 text-blue-600",
    activeClass: "bg-blue-600 text-white",
  },
  {
    symbol: "000660.KS",
    name: "SK하이닉스",
    label: "SK",
    color: "#ea580c",
    iconClass: "bg-orange-50 text-orange-600",
    activeClass: "bg-orange-600 text-white",
  },
  {
    symbol: "035420.KS",
    name: "NAVER",
    label: "N",
    color: "#16a34a",
    iconClass: "bg-green-50 text-green-600",
    activeClass: "bg-green-600 text-white",
  },
  {
    symbol: "AAPL",
    name: "애플",
    label: "A",
    color: "#475569",
    iconClass: "bg-slate-100 text-slate-700",
    activeClass: "bg-slate-700 text-white",
  },
  {
    symbol: "NVDA",
    name: "엔비디아",
    label: "N",
    color: "#65a30d",
    iconClass: "bg-lime-50 text-lime-600",
    activeClass: "bg-lime-600 text-white",
  },
  {
    symbol: "TSLA",
    name: "테슬라",
    label: "T",
    color: "#dc2626",
    iconClass: "bg-red-50 text-red-600",
    activeClass: "bg-red-600 text-white",
  },
];

// 가격 표시
function formatPrice(
  price: number | null,
  currency: string
) {
  if (price === null) return "-";

  if (currency === "KRW") {
    return `${price.toLocaleString("ko-KR")}원`;
  }

  return price.toLocaleString("en-US", {
    style: "currency",
    currency,
  });
}

// 한국 시간 표시
function formatTime(timestamp: number | null) {
  if (timestamp === null) return "-";

  return new Date(timestamp * 1000).toLocaleString(
    "ko-KR",
    {
      timeZone: "Asia/Seoul",
    }
  );
}

// 기업별 아이콘
function StockIcon({ symbol }: { symbol: string }) {
  const info = stockNames.find(
    (item) => item.symbol === symbol
  );

  if (symbol === "AAPL") return <Apple size={24} />;
  if (symbol === "NVDA") return <Cpu size={24} />;
  if (symbol === "TSLA") return <Car size={24} />;

  return (
    <span className="text-xl font-bold">
      {info?.label ?? "S"}
    </span>
  );
}

// 개별 주식 카드
function StockCard({ stock }: { stock: Stock }) {
  const info = stockNames.find(
    (item) => item.symbol === stock.symbol
  );

  const rate = stock.changeRate;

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

      {/* 기업 정보 */}
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            info?.iconClass ??
            "bg-slate-100 text-slate-600"
          }`}
        >
          <StockIcon symbol={stock.symbol} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {stock.name}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {stock.symbol}
          </p>
        </div>
      </div>

      {/* 현재 가격 */}
      <p className="mt-6 text-sm text-slate-500">
        현재 가격
      </p>

      <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
        {formatPrice(stock.price, stock.currency)}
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

      {/* 상세 시세 */}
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
            {formatPrice(stock.high, stock.currency)}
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
            {formatPrice(stock.low, stock.currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Activity size={16} />
            거래량
          </div>

          <span className="font-semibold tabular-nums text-slate-800">
            {stock.volume === null
              ? "-"
              : `${stock.volume.toLocaleString("ko-KR")}주`}
          </span>
        </div>

      </div>

      {/* 시세 기준 시간 */}
      <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        <Clock size={14} className="shrink-0" />

        <span>
          {formatTime(stock.marketTime)}
        </span>
      </div>

    </div>
  );
}

export default function StocksPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState("");

  const [selectedSymbol, setSelectedSymbol] =
    useState("005930.KS");

  const [history, setHistory] = useState<History[]>([]);
  const [currency, setCurrency] = useState("KRW");
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState("");
  const [chartUpdated, setChartUpdated] = useState("");

  const selectedStock =
    stockNames.find(
      (item) => item.symbol === selectedSymbol
    ) ?? stockNames[0];

  // 주식 시세 수집
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchStocks() {
      try {
        const response = await fetch("/api/stocks", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("API 요청 실패");
        }

        const data = await response.json();

        if (!active) return;

        setStocks(data.stocks);
        setFailed(data.failed ?? []);
        setError("");

        setLastUpdated(
          new Date().toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })
        );
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        console.error(error);
        setError("주식 데이터를 가져오지 못했습니다.");
      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(fetchStocks, 60000);
        }
      }
    }

    fetchStocks();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // 주가 그래프 데이터 수집
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchHistory() {
      try {
        const response = await fetch(
          `/api/stocks/history?symbol=${encodeURIComponent(selectedSymbol)}`,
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

        setHistory(data.history);
        setCurrency(data.currency);
        setChartError("");

        setChartUpdated(
          new Date().toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })
        );
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        console.error(error);

        setChartError(
          "주가 그래프 데이터를 가져오지 못했습니다."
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

  // 그래프 종목 선택
  function selectStock(symbol: string) {
    if (symbol === selectedSymbol) return;

    setHistory([]);
    setChartLoading(true);
    setChartError("");
    setChartUpdated("");
    setSelectedSymbol(symbol);
  }

  // 국내 및 미국 주식 분류
  const koreanStocks = stocks.filter(
    (stock) => stock.currency === "KRW"
  );

  const americanStocks = stocks.filter(
    (stock) => stock.currency === "USD"
  );

  // 그래프 가격 요약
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
        ? "일부 종목 수신 실패"
        : "데이터 수신 정상";

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
            STOCK MARKET
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            주식시장
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            국내 및 글로벌 주식시장 모니터링
          </p>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
          <ChartCandlestick size={28} />
        </div>

      </header>

      {/* 데이터 수집 현황 */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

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
                Yahoo Finance API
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
              수신한 주식 데이터
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {stocks.length} / 6개
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              국내 주식
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {koreanStocks.length} / 3개
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              미국 주식
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {americanStocks.length} / 3개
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
          주식 데이터를 불러오는 중입니다...
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          {stocks.length > 0 && " 이전 데이터를 표시합니다."}
        </div>
      )}

      {!error && failed.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          일부 종목 수신 실패: {failed.join(", ")}
        </div>
      )}

      {/* 기존 시장 지수 컴포넌트 */}
      <MarketIndices />

      {/* 국내 주식시장 */}
      <section className="mt-10">

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Landmark size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              국내 주식시장
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              KOREA MARKET · KRW
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {koreanStocks.map((stock) => (
            <StockCard
              key={stock.symbol}
              stock={stock}
            />
          ))}
        </div>

      </section>

      {/* 미국 주식시장 */}
      <section className="mt-10">

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Globe size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              미국 주식시장
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              US MARKET · USD
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {americanStocks.map((stock) => (
            <StockCard
              key={stock.symbol}
              stock={stock}
            />
          ))}
        </div>

      </section>

      {/* 주가 변화 그래프 */}
      <section className="mt-10 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
              STOCK PRICE TREND
            </p>

            <h2 className="text-xl font-bold text-slate-900">
              주가 변화 추이
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              최근 1개월 일봉 가격
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ChartNoAxesCombined size={24} />
          </div>

        </div>

        {/* 종목 선택 버튼 */}
        <div className="mt-6 flex flex-wrap gap-2">
          {stockNames.map((stock) => (
            <button
              key={stock.symbol}
              type="button"
              aria-pressed={
                selectedSymbol === stock.symbol
              }
              onClick={() => selectStock(stock.symbol)}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                selectedSymbol === stock.symbol
                  ? `${stock.activeClass} shadow-sm`
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {stock.name}
            </button>
          ))}
        </div>

        {/* 주가 요약 */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ChartNoAxesCombined size={17} />
              최근 일봉 가격
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-slate-900">
              {formatPrice(latestPrice, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-red-50 p-4">
            <div className="flex items-center gap-2 text-sm text-red-500">
              <TrendingUp size={17} />
              구간 최고 종가
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-red-600">
              {formatPrice(highestPrice, currency)}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-sm text-blue-500">
              <TrendingDown size={17} />
              구간 최저 종가
            </div>

            <p className="mt-3 break-words text-xl font-bold tabular-nums text-blue-600">
              {formatPrice(lowestPrice, currency)}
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
            {history.length > 0 && " 이전 데이터를 표시합니다."}
          </div>
        )}

        {!chartLoading &&
          !chartError &&
          history.length === 0 && (
            <div className="mt-6 flex h-[280px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              표시할 주가 데이터가 없습니다.
            </div>
          )}

        {/* 주가 영역 그래프 */}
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
                    id="stockPriceGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={selectedStock.color}
                      stopOpacity={0.28}
                    />

                    <stop
                      offset="100%"
                      stopColor={selectedStock.color}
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
                  width={90}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    formatPrice(Number(value), currency)
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    formatPrice(Number(value), currency),
                    "일봉 가격",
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
                    color: selectedStock.color,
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
                  stroke={selectedStock.color}
                  strokeWidth={2.5}
                  fill="url(#stockPriceGradient)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: selectedStock.color,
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
                  backgroundColor: selectedStock.color,
                }}
              />

              <span className="text-sm font-semibold text-slate-700">
                {selectedStock.name} 주가
              </span>
            </div>

            <span className="text-xs text-slate-500">
              수신한 일봉: {history.length}개
            </span>

          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            최근 1개월 동안의 일봉 가격을 표시합니다.
            구간 최고·최저 종가는 수신한 일봉 가격을
            기준으로 계산하며, 거래 중인 일봉의 가격은
            변동될 수 있습니다.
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

      </section>

      {/* 데이터 출처 및 안내 */}
      <footer className="mt-8 space-y-2 text-xs leading-relaxed text-slate-500">
        <p>데이터 출처: Yahoo Finance</p>
        <p>시세는 지연될 수 있습니다.</p>
        <p>시세 기준 시간은 한국 시간으로 표시합니다.</p>
        <p>국내 주식은 원화, 미국 주식은 달러 기준입니다.</p>
      </footer>

    </main>
  );
}
