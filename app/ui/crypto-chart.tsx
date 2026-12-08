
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
  Bitcoin,
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Clock,
  RefreshCw,
} from "lucide-react";

type Candle = {
  candle_date_time_kst: string;
  trade_price: number;
};

type ChartData = {
  time: string;
  price: number;
};

// 암호화폐별 그래프 디자인
const markets = [
  {
    name: "비트코인",
    code: "KRW-BTC",
    symbol: "₿",
    color: "#f97316",
    activeClass: "bg-orange-500 text-white",
  },
  {
    name: "이더리움",
    code: "KRW-ETH",
    symbol: "◆",
    color: "#6366f1",
    activeClass: "bg-indigo-600 text-white",
  },
  {
    name: "리플",
    code: "KRW-XRP",
    symbol: "X",
    color: "#475569",
    activeClass: "bg-slate-700 text-white",
  },
];

// 가격 표시
function formatPrice(price: number | undefined) {
  if (price === undefined) return "-";

  return price.toLocaleString("ko-KR") + "원";
}

// 그래프 Y축 가격 단위 표시
function formatAxisPrice(value: number) {
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(2)}억`;
  }

  if (value >= 10000) {
    return `${Number((value / 10000).toFixed(2)).toLocaleString("ko-KR")}만`;
  }

  return value.toLocaleString("ko-KR");
}

export default function CryptoChart() {
  const [market, setMarket] = useState("KRW-BTC");
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  // 현재 선택한 암호화폐
  const selectedMarket =
    markets.find((item) => item.code === market) ??
    markets[0];

  // 캔들 데이터 수집 및 자동 갱신
  useEffect(() => {
    const controller = new AbortController();

    let timer: ReturnType<typeof setTimeout>;

    async function fetchCandles() {
      try {
        const response = await fetch(
          `/api/crypto/candles?market=${market}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("캔들 API 요청 실패");
        }

        const candles: Candle[] = await response.json();

        const chartData = [...candles]
          .reverse()
          .map((candle) => ({
            time: candle.candle_date_time_kst
              .slice(5, 16)
              .replace("T", " "),
            price: candle.trade_price,
          }));

        if (controller.signal.aborted) return;

        setData(chartData);
        setError("");

        setLastUpdated(
          new Date().toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })
        );
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error(error);
        setError("차트 데이터를 가져오지 못했습니다.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);

          timer = setTimeout(fetchCandles, 30000);
        }
      }
    }

    fetchCandles();

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [market]);

  // 최근 캔들 종가
  const latestPrice =
    data.length > 0
      ? data[data.length - 1].price
      : undefined;

  // 구간 최고 종가
  const highestPrice =
    data.length > 0
      ? Math.max(...data.map((item) => item.price))
      : undefined;

  // 구간 최저 종가
  const lowestPrice =
    data.length > 0
      ? Math.min(...data.map((item) => item.price))
      : undefined;

  // 암호화폐 선택
  function selectMarket(code: string) {
    if (market === code) return;

    setLoading(true);
    setError("");
    setData([]);
    setLastUpdated("");
    setMarket(code);
  }

  return (
    <section className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      {/* 그래프 제목 */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
            PRICE TREND
          </p>

          <h2 className="text-xl font-bold text-slate-900">
            암호화폐 가격 변화 추이
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            최근 60분 단위 캔들 24개 (한국 시간)
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ChartNoAxesCombined size={24} />
        </div>

      </div>

      {/* 암호화폐 선택 버튼 */}
      <div className="mt-6 flex flex-wrap gap-2">

        {markets.map((item) => (
          <button
            key={item.code}
            type="button"
            aria-pressed={market === item.code}
            onClick={() => selectMarket(item.code)}
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors duration-200 ${
              market === item.code
                ? `${item.activeClass} shadow-sm`
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >

            {item.code === "KRW-BTC" ? (
              <Bitcoin size={18} />
            ) : (
              <span className="text-base font-bold">
                {item.symbol}
              </span>
            )}

            {item.name}

          </button>
        ))}

      </div>

      {/* 가격 요약 정보 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* 최근 캔들 종가 */}
        <div className="min-w-0 rounded-xl bg-slate-50 p-4">

          <div className="flex items-center gap-2 text-sm text-slate-500">

            <ChartNoAxesCombined size={17} />

            최근 캔들 종가

          </div>

          <p className="mt-3 break-words text-xl font-bold tracking-tight tabular-nums text-slate-900">
            {formatPrice(latestPrice)}
          </p>

        </div>

        {/* 구간 최고 종가 */}
        <div className="min-w-0 rounded-xl bg-red-50 p-4">

          <div className="flex items-center gap-2 text-sm text-red-500">

            <TrendingUp size={17} />

            구간 최고 종가

          </div>

          <p className="mt-3 break-words text-xl font-bold tracking-tight tabular-nums text-red-600">
            {formatPrice(highestPrice)}
          </p>

        </div>

        {/* 구간 최저 종가 */}
        <div className="min-w-0 rounded-xl bg-blue-50 p-4">

          <div className="flex items-center gap-2 text-sm text-blue-500">

            <TrendingDown size={17} />

            구간 최저 종가

          </div>

          <p className="mt-3 break-words text-xl font-bold tracking-tight tabular-nums text-blue-600">
            {formatPrice(lowestPrice)}
          </p>

        </div>

      </div>

      {/* 로딩 안내 */}
      {loading && (
        <div className="mt-6 flex h-[280px] items-center justify-center gap-3 text-sm text-slate-500">

          <RefreshCw
            size={20}
            className="animate-spin text-blue-600"
          />

          차트 데이터를 불러오는 중입니다...

        </div>
      )}

      {/* 오류 안내 */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          {error}
          {data.length > 0 && " 이전 데이터를 표시합니다."}

        </div>
      )}

      {/* 데이터가 없는 경우 */}
      {!loading && !error && data.length === 0 && (
        <div className="mt-6 flex h-[280px] items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">

          표시할 데이터가 없습니다.

        </div>
      )}

      {/* 암호화폐 가격 그래프 */}
      {data.length > 0 && (
        <div className="mt-8 h-[280px] w-full min-w-0 sm:h-[350px] lg:h-[380px]">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10,
              }}
            >

              {/* 그래프 그라데이션 */}
              <defs>
                <linearGradient
                  id="cryptoPriceGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={selectedMarket.color}
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="100%"
                    stopColor={selectedMarket.color}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              {/* 그래프 격자 */}
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                vertical={false}
              />

              {/* 시간 축 */}
              <XAxis
                dataKey="time"
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                tickLine={false}
                axisLine={{
                  stroke: "#e2e8f0",
                }}
                tickMargin={12}
                minTickGap={35}
              />

              {/* 가격 축 */}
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
                  formatAxisPrice(Number(value))
                }
              />

              {/* 마우스 툴팁 */}
              <Tooltip
                formatter={(value) => [
                  formatPrice(Number(value)),
                  "캔들 종가",
                ]}
                labelFormatter={(label) =>
                  `${label} (KST)`
                }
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
                  color: selectedMarket.color,
                  fontWeight: 600,
                }}
                cursor={{
                  stroke: "#94a3b8",
                  strokeDasharray: "4 4",
                }}
              />

              {/* 가격 영역 그래프 */}
              <Area
                type="linear"
                dataKey="price"
                stroke={selectedMarket.color}
                strokeWidth={2.5}
                fill="url(#cryptoPriceGradient)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: selectedMarket.color,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>
      )}

      {/* 그래프 안내 */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4">

        <div className="flex flex-wrap items-center gap-4">

          <div className="flex items-center gap-2">

            <span
              className="h-3 w-3 rounded-full"
              style={{
                backgroundColor: selectedMarket.color,
              }}
            />

            <span className="text-sm font-semibold text-slate-700">
              {selectedMarket.name} 가격
            </span>

          </div>

          <span className="text-xs text-slate-500">
            수신한 캔들: {data.length}개
          </span>

        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          그래프는 60분 단위 캔들의 종가를 연결한 것으로,
          현재 진행 중인 캔들의 가격은 변동될 수 있습니다.
          구간 최고·최저 종가는 표시된 캔들 종가를 기준으로 계산합니다.
        </p>

      </div>

      {/* 데이터 수신 정보 */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">

        <div className="flex items-center gap-2 text-xs text-slate-500">

          <Clock size={15} />

          마지막 수신: {lastUpdated || "-"}

        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">

          <RefreshCw size={15} />

          요청 완료 후 30초 자동 갱신

        </div>

      </div>

      <p className="mt-4 text-xs text-slate-400">
        데이터 출처: 업비트 캔들 API
      </p>

    </section>
  );
}
