
"use client";

import { useEffect, useState } from "react";

import {
  Activity,
  Bitcoin,
  ChartCandlestick,
  ChartNoAxesCombined,
  DollarSign,
  Coins,
  ShieldAlert,
  Database,
  Clock,
  RefreshCw,
  Info,
} from "lucide-react";

import {
  fetchMarketData,
  type MarketData,
} from "./lib/market-data";

import { analyzeRisk } from "./lib/market-analysis";

import DashboardCard from "./ui/dashboard-card";
import DashboardAnalysis from "./ui/dashboard-analysis";

// 가격 및 지수 표시
function formatPrice(
  price: number | null | undefined,
  unit: string,
  digits = 2
) {
  if (price == null) return "-";

  return (
    price.toLocaleString("ko-KR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }) + unit
  );
}

// 한국 시간 표시
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
}

export default function Home() {
  const [marketData, setMarketData] =
    useState<MarketData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 금융 데이터 수집 및 자동 갱신
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function loadMarketData() {
      try {
        const data = await fetchMarketData(
          controller.signal
        );

        if (!active) return;

        setMarketData(data);
        setError("");
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        console.error(error);
        setError("금융 데이터를 가져오지 못했습니다.");
      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(loadMarketData, 60000);
        }
      }
    }

    loadMarketData();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // 금융 데이터 분류
  const crypto = marketData?.crypto ?? [];
  const stocks = marketData?.stocks ?? [];
  const indices = marketData?.indices ?? [];
  const exchanges = marketData?.exchanges ?? [];
  const economy = marketData?.economy ?? [];

  // 주요 금융지표 선택
  const bitcoin = crypto.find(
    (item) => item.symbol === "KRW-BTC"
  );

  const kospi = indices.find(
    (item) => item.symbol === "^KS11"
  );

  const nasdaq = indices.find(
    (item) => item.symbol === "^IXIC"
  );

  const dollar = exchanges.find(
    (item) => item.symbol === "USDKRW=X"
  );

  const gold = economy.find(
    (item) => item.symbol === "GC=F"
  );

  const vix = economy.find(
    (item) => item.symbol === "^VIX"
  );

  // VIX 위험도 분석
  const risk = analyzeRisk(vix?.price ?? null);

  // 전체 데이터 개수
  const total =
    crypto.length +
    stocks.length +
    indices.length +
    exchanges.length +
    economy.length;

  const expectedTotal = 26;

  const receiveRate = Math.min(
    100,
    Math.round((total / expectedTotal) * 100)
  );

  const failed = marketData?.failed ?? [];

  const partial =
    failed.length > 0 ||
    (marketData !== null && total < expectedTotal);

  // 데이터 수신 상태
  const statusText = error
    ? "데이터 수신 오류"
    : loading
      ? "데이터 수신 중"
      : partial
        ? "일부 데이터 수신 실패"
        : "데이터 수신 정상";

  const statusColor = error
    ? "text-red-700 bg-red-50"
    : loading
      ? "text-slate-600 bg-slate-100"
      : partial
        ? "text-amber-700 bg-amber-50"
        : "text-green-700 bg-green-50";

  const dotColor = error
    ? "bg-red-500"
    : loading
      ? "bg-slate-400"
      : partial
        ? "bg-amber-500"
        : "bg-green-500";

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
            MARKET OVERVIEW
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Smart Finance Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            글로벌 금융시장 종합 모니터링 시스템
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

          <Activity
            size={19}
            className="text-blue-600"
          />

          <span className="text-sm font-medium text-slate-600">
            시장 모니터링
          </span>

        </div>

      </header>

      {/* 데이터 수신 상태 */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-lg font-bold text-slate-900">
            데이터 수집 현황
          </h2>

          <div
            role="status"
            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${statusColor}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${dotColor}`}
            />

            {statusText}
          </div>

        </div>

        {/* 데이터 수집 상세 정보 */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {/* 수신 데이터 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-slate-500">
              <Database size={17} />
              <span className="text-sm">
                수신한 금융 데이터
              </span>
            </div>

            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {total}

              <span className="text-lg font-medium text-slate-400">
                {" "}/ {expectedTotal}개
              </span>
            </p>

          </div>

          {/* 자동 갱신 주기 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-slate-500">
              <RefreshCw size={17} />
              <span className="text-sm">
                자동 갱신 주기
              </span>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              60초
            </p>

            <p className="mt-1 text-xs text-slate-400">
              요청 완료 후 자동 갱신
            </p>

          </div>

          {/* 마지막 수신 시간 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-slate-500">
              <Clock size={17} />
              <span className="text-sm">
                마지막 수신 시간
              </span>
            </div>

            <p className="mt-3 text-base font-bold tabular-nums text-slate-900">
              {marketData
                ? formatTime(marketData.updatedAt)
                : "-"}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              한국 표준시 (KST)
            </p>

          </div>

        </div>

        {/* 데이터 수신율 */}
        <div className="mt-6">

          <div className="mb-2 flex items-center justify-between">

            <p className="text-xs font-medium text-slate-500">
              {error ? "마지막 데이터 수신율" : "데이터 수신율"}
            </p>

            <p className="text-sm font-bold tabular-nums text-slate-700">
              {receiveRate}%
            </p>

          </div>

          <div
            role="progressbar"
            aria-label="데이터 수신율"
            aria-valuenow={receiveRate}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                error
                  ? "bg-slate-400"
                  : receiveRate === 100
                    ? "bg-green-500"
                    : "bg-amber-500"
              }`}
              style={{ width: `${receiveRate}%` }}
            />
          </div>

        </div>

      </section>

      {/* 로딩 안내 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">

          <RefreshCw
            size={18}
            className="animate-spin"
          />

          금융 데이터를 불러오는 중입니다...

        </div>
      )}

      {/* 오류 안내 */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          {error}
          {marketData && " 이전 데이터를 표시합니다."}

        </div>
      )}

      {/* 일부 데이터 수신 실패 안내 */}
      {!error && partial && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">

          일부 데이터 수신 실패
          {failed.length > 0 && `: ${failed.join(", ")}`}

        </div>
      )}

      {marketData && (
        <>
          {/* 주요 금융지표 */}
          <section className="mt-8">

            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                주요 금융지표
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                글로벌 금융시장의 핵심 지표를 확인하세요.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

              <DashboardCard
                title="비트코인"
                value={formatPrice(bitcoin?.price, "원", 0)}
                changeRate={bitcoin?.changeRate}
                description="암호화폐 상세 보기"
                href="/crypto"
                icon={Bitcoin}
                iconColor="text-orange-600"
                iconBackground="bg-orange-50"
              />

              <DashboardCard
                title="코스피"
                value={formatPrice(kospi?.price, " pt")}
                changeRate={kospi?.changeRate}
                description="국내 주식시장 상세 보기"
                href="/stocks"
                icon={ChartCandlestick}
                iconColor="text-blue-600"
                iconBackground="bg-blue-50"
              />

              <DashboardCard
                title="나스닥"
                value={formatPrice(nasdaq?.price, " pt")}
                changeRate={nasdaq?.changeRate}
                description="미국 주식시장 상세 보기"
                href="/stocks"
                icon={ChartNoAxesCombined}
                iconColor="text-violet-600"
                iconBackground="bg-violet-50"
              />

              <DashboardCard
                title="미국 달러"
                value={formatPrice(dollar?.price, "원")}
                changeRate={dollar?.changeRate}
                description="환율 상세 보기"
                href="/exchange"
                icon={DollarSign}
                iconColor="text-green-600"
                iconBackground="bg-green-50"
              />

              <DashboardCard
                title="국제 금 가격"
                value={formatPrice(gold?.price, " USD/oz")}
                changeRate={gold?.changeRate}
                description="경제지표 상세 보기"
                href="/economy"
                icon={Coins}
                iconColor="text-amber-600"
                iconBackground="bg-amber-50"
              />

              <DashboardCard
                title="VIX 변동성 지수"
                value={formatPrice(vix?.price, " pt")}
                status={risk.status}
                statusColor={risk.color}
                description="시장 분석 상세 보기"
                href="/analysis"
                icon={ShieldAlert}
                iconColor="text-rose-600"
                iconBackground="bg-rose-50"
              />

            </div>

          </section>

          {/* 종합 시장 분석 및 시각화 */}
          <DashboardAnalysis marketData={marketData} />

        </>
      )}

      {/* 데이터 출처 및 안내 */}
      <footer className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex items-center gap-2">

          <Info
            size={18}
            className="text-blue-600"
          />

          <h2 className="text-sm font-bold text-slate-700">
            데이터 출처 및 이용 안내
          </h2>

        </div>

        <div className="mt-4 space-y-2 text-xs leading-relaxed text-slate-500">

          <p>데이터 출처: Upbit, Yahoo Finance</p>
          <p>금융 데이터는 자동으로 갱신됩니다.</p>
          <p>시장별 거래시간 및 시세 기준은 서로 다를 수 있습니다.</p>
          <p>일부 시세는 지연될 수 있습니다.</p>
          <p>분석 결과는 투자 추천이나 미래 가격 예측이 아닙니다.</p>

        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">

          Smart Finance Dashboard · IoT Final Project

        </div>

      </footer>

    </main>
  );
}
