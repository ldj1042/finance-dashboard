
"use client";

import { useEffect, useState } from "react";

import {
  ChartNoAxesCombined,
  Database,
  Clock,
  RefreshCw,
  CircleCheck,
  CircleAlert,
  Bitcoin,
  Landmark,
  Globe,
  ChartCandlestick,
  Package,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  ShieldAlert,
  FileText,
  Info,
  DollarSign,
} from "lucide-react";

import {
  analyzeMarket,
  analyzeRisk,
  analyzeExchange,
  createMarketSummary,
  type AnalysisResult,
} from "../lib/market-analysis";

import {
  fetchMarketData,
  type MarketData,
} from "../lib/market-data";

import RiskGauge from "../ui/risk-gauge";
import MarketComparison from "../ui/market-comparison";

// 전체 금융 데이터 수집 목표
const TOTAL_TARGET = 26;

// 시장별 디자인 설정
const marketStyles = [
  {
    title: "암호화폐 시장",
    subtitle: "CRYPTO MARKET",
    icon: Bitcoin,
    background: "bg-orange-50",
    textColor: "text-orange-600",
  },
  {
    title: "국내 주식시장",
    subtitle: "KOREAN MARKET",
    icon: Landmark,
    background: "bg-blue-50",
    textColor: "text-blue-600",
  },
  {
    title: "미국 주식시장",
    subtitle: "US MARKET",
    icon: Globe,
    background: "bg-indigo-50",
    textColor: "text-indigo-600",
  },
  {
    title: "주요 개별 주식",
    subtitle: "INDIVIDUAL STOCKS",
    icon: ChartCandlestick,
    background: "bg-emerald-50",
    textColor: "text-emerald-600",
  },
  {
    title: "원자재 시장",
    subtitle: "COMMODITIES",
    icon: Package,
    background: "bg-amber-50",
    textColor: "text-amber-600",
  },
];

// 한국 시간 표시
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
}

// 등락률 표시
function formatRate(rate: number | null) {
  if (rate === null || !Number.isFinite(rate)) {
    return "-";
  }

  return `${rate > 0 ? "+" : ""}${rate.toFixed(2)}%`;
}

// 가격 표시
function formatPrice(price: number | null) {
  if (price === null || !Number.isFinite(price)) {
    return "-";
  }

  return price.toLocaleString("ko-KR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// 등락률 색상
function getRateColor(rate: number | null) {
  if (rate === null || !Number.isFinite(rate)) {
    return "text-slate-500";
  }

  if (rate > 0) return "text-red-600";
  if (rate < 0) return "text-blue-600";

  return "text-slate-500";
}

// 등락률 아이콘
function getRateIcon(rate: number | null) {
  if (rate === null || !Number.isFinite(rate)) {
    return Minus;
  }

  if (rate > 0) return TrendingUp;
  if (rate < 0) return TrendingDown;

  return Minus;
}

// 시장별 디자인 정보
function getMarketStyle(title: string) {
  return (
    marketStyles.find(
      (item) => item.title === title
    ) ?? marketStyles[0]
  );
}

// 시장 분석 카드
function AnalysisCard({
  analysis,
}: {
  analysis: AnalysisResult;
}) {
  const style = getMarketStyle(analysis.title);

  const Icon = style.icon;

  const RateIcon = getRateIcon(
    analysis.averageChange
  );

  // 유효한 등락률이 존재하는 종목 수
  const validCount =
    analysis.rising +
    analysis.falling +
    analysis.unchanged;

  // 상승·하락·보합 비율
  const risingPercent =
    validCount > 0
      ? (analysis.rising / validCount) * 100
      : 0;

  const fallingPercent =
    validCount > 0
      ? (analysis.falling / validCount) * 100
      : 0;

  const unchangedPercent =
    validCount > 0
      ? (analysis.unchanged / validCount) * 100
      : 0;

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6">

      {/* 시장별 제목 */}
      <div className="flex items-start gap-3">

        <div
          className={`shrink-0 rounded-xl p-3 ${style.background} ${style.textColor}`}
        >
          <Icon size={25} />
        </div>

        <div className="min-w-0">

          <h3 className="text-lg font-bold text-slate-900">
            {analysis.title}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {style.subtitle}
          </p>

        </div>

      </div>

      {/* 시장 상태 */}
      <div className="mt-6">

        <p className="text-sm text-slate-500">
          시장 분석 결과
        </p>

        <p
          className={`mt-2 text-2xl font-bold ${analysis.color}`}
        >
          {analysis.status}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          {analysis.description}
        </p>

      </div>

      {/* 평균 등락률 */}
      <div className="mt-5 border-t border-slate-100 pt-5">

        <p className="text-sm text-slate-500">
          평균 등락률
        </p>

        <p
          className={`mt-2 flex items-center gap-2 text-2xl font-bold tabular-nums ${getRateColor(
            analysis.averageChange
          )}`}
        >
          <RateIcon size={23} />

          {formatRate(analysis.averageChange)}
        </p>

      </div>

      {/* 상승·하락·보합 */}
      <div className="mt-5 grid grid-cols-3 gap-2">

        <div className="rounded-xl bg-red-50 p-3 text-center">

          <TrendingUp
            size={17}
            className="mx-auto text-red-500"
          />

          <p className="mt-2 text-xs text-red-500">
            상승
          </p>

          <p className="mt-1 text-lg font-bold text-red-600">
            {analysis.rising}
            <span className="ml-0.5 text-xs">
              개
            </span>
          </p>

        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-center">

          <TrendingDown
            size={17}
            className="mx-auto text-blue-500"
          />

          <p className="mt-2 text-xs text-blue-500">
            하락
          </p>

          <p className="mt-1 text-lg font-bold text-blue-600">
            {analysis.falling}
            <span className="ml-0.5 text-xs">
              개
            </span>
          </p>

        </div>

        <div className="rounded-xl bg-slate-100 p-3 text-center">

          <Minus
            size={17}
            className="mx-auto text-slate-500"
          />

          <p className="mt-2 text-xs text-slate-500">
            보합
          </p>

          <p className="mt-1 text-lg font-bold text-slate-600">
            {analysis.unchanged}
            <span className="ml-0.5 text-xs">
              개
            </span>
          </p>

        </div>

      </div>

      {/* 상승·하락·보합 비율 막대 */}
      <div className="mt-5">

        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">

          <span>등락 분포</span>

          <span>
            유효 데이터 {validCount}개
          </span>

        </div>

        <div
          className="flex h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="img"
          aria-label={`상승 ${analysis.rising}개, 하락 ${analysis.falling}개, 보합 ${analysis.unchanged}개`}
        >

          <div
            className="bg-red-500 transition-all"
            style={{
              width: `${risingPercent.toFixed(4)}%`,
            }}
          />

          <div
            className="bg-blue-500 transition-all"
            style={{
              width: `${fallingPercent.toFixed(4)}%`,
            }}
          />

          <div
            className="bg-slate-400 transition-all"
            style={{
              width: `${unchangedPercent.toFixed(4)}%`,
            }}
          />

        </div>

      </div>

      {/* 분석 대상 */}
      <div className="mt-auto pt-5">

        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-xs text-slate-500">

          <Database size={15} />

          분석 대상: {analysis.total}개

        </div>

      </div>

    </article>
  );
}

export default function AnalysisPage() {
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
      } catch {
        if (!active) return;

        setError(
          "시장 분석 데이터를 가져오지 못했습니다."
        );
      } finally {
        if (active) {
          setLoading(false);

          timer = setTimeout(
            loadMarketData,
            60000
          );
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

  // 통합 금융 데이터
  const crypto = marketData?.crypto ?? [];
  const stocks = marketData?.stocks ?? [];
  const indices = marketData?.indices ?? [];
  const exchanges = marketData?.exchanges ?? [];
  const economy = marketData?.economy ?? [];

  // 국내 주식시장 지수
  const domesticIndices = indices.filter(
    (item) =>
      ["^KS11", "^KQ11"].includes(item.symbol)
  );

  // 미국 주식시장 지수
  const overseasIndices = indices.filter(
    (item) =>
      ["^IXIC", "^GSPC", "^DJI"].includes(
        item.symbol
      )
  );

  // 원자재 데이터
  const commodities = economy.filter(
    (item) =>
      ["GC=F", "SI=F", "CL=F", "BZ=F"].includes(
        item.symbol
      )
  );

  // 달러 환율
  const dollar = exchanges.find(
    (item) => item.symbol === "USDKRW=X"
  );

  // VIX 변동성 지수
  const vix = economy.find(
    (item) => item.symbol === "^VIX"
  );

  // 시장별 분석
  const cryptoAnalysis = analyzeMarket(
    "암호화폐 시장",
    crypto
  );

  const domesticAnalysis = analyzeMarket(
    "국내 주식시장",
    domesticIndices
  );

  const overseasAnalysis = analyzeMarket(
    "미국 주식시장",
    overseasIndices
  );

  const stockAnalysis = analyzeMarket(
    "주요 개별 주식",
    stocks
  );

  const commodityAnalysis = analyzeMarket(
    "원자재 시장",
    commodities
  );

  // 환율 분석
  const exchangeAnalysis = analyzeExchange(dollar);

  // VIX 위험도 분석
  const risk = analyzeRisk(vix?.price ?? null);

  const analyses = [
    cryptoAnalysis,
    domesticAnalysis,
    overseasAnalysis,
    stockAnalysis,
    commodityAnalysis,
  ];

  // 종합 시장 분석
  const summary = createMarketSummary(
    analyses,
    risk
  );

  // 전체 금융 데이터 개수
  const total =
    crypto.length +
    stocks.length +
    indices.length +
    exchanges.length +
    economy.length;

  const failed = marketData?.failed ?? [];

  // 데이터 수신 진행률
  const receivePercent = Math.min(
    100,
    (total / TOTAL_TARGET) * 100
  );

  // 데이터 수신 상태
  const statusText = error
    ? "데이터 수신 오류"
    : loading
      ? "데이터 수신 중"
      : failed.length > 0 || total < TOTAL_TARGET
        ? "일부 데이터 미수신"
        : "데이터 수신 정상";

  const statusColor = error
    ? "bg-red-50 text-red-600"
    : loading
      ? "bg-slate-100 text-slate-500"
      : failed.length > 0 || total < TOTAL_TARGET
        ? "bg-amber-50 text-amber-600"
        : "bg-green-50 text-green-600";

  const StatusIcon = error
    ? CircleAlert
    : loading
      ? RefreshCw
      : failed.length > 0 || total < TOTAL_TARGET
        ? CircleAlert
        : CircleCheck;

  const DollarRateIcon = getRateIcon(
    dollar?.changeRate ?? null
  );

  // 수신 데이터 분류
  const dataGroups = [
    {
      name: "암호화폐",
      count: crypto.length,
      target: 3,
      icon: Bitcoin,
      background: "bg-orange-50",
      textColor: "text-orange-600",
    },
    {
      name: "주식",
      count: stocks.length,
      target: 6,
      icon: ChartCandlestick,
      background: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      name: "시장 지수",
      count: indices.length,
      target: 5,
      icon: ChartNoAxesCombined,
      background: "bg-indigo-50",
      textColor: "text-indigo-600",
    },
    {
      name: "환율",
      count: exchanges.length,
      target: 5,
      icon: ArrowLeftRight,
      background: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      name: "경제지표",
      count: economy.length,
      target: 7,
      icon: Landmark,
      background: "bg-violet-50",
      textColor: "text-violet-600",
    },
  ];

  return (
    <main className="min-h-screen min-w-0 bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <div className="flex items-start gap-4">

        <div className="shrink-0 rounded-2xl bg-blue-600 p-3.5 text-white shadow-sm">

          <ChartNoAxesCombined size={28} />

        </div>

        <div>

          <p className="mb-1 text-xs font-bold tracking-widest text-blue-600">
            MARKET ANALYSIS
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            시장 분석
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            수집한 글로벌 금융 데이터를 기반으로
            시장 동향과 변동성을 종합적으로 분석합니다.
          </p>

        </div>

      </div>

      {/* 데이터 수집 현황 */}
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Database size={22} />
            </div>

            <div>

              <h2 className="font-bold text-slate-900">
                통합 데이터 수집 현황
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                INTEGRATED DATA STATUS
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

        {/* 수집 상태 요약 */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">

            <p className="flex items-center gap-2 text-xs text-slate-500">

              <Database size={15} />

              전체 금융 데이터

            </p>

            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">

              {total}

              <span className="ml-1 text-sm font-medium text-slate-400">
                / {TOTAL_TARGET}
              </span>

            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">

              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${receivePercent.toFixed(4)}%`,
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

              {marketData
                ? formatTime(marketData.updatedAt)
                : "수신 대기 중"}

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

        {/* 카테고리별 데이터 수신 현황 */}
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">

          {dataGroups.map((group) => {
            const Icon = group.icon;

            return (
              <div
                key={group.name}
                className="min-w-0 rounded-xl border border-slate-100 p-3"
              >

                <div className="flex items-center gap-2">

                  <div
                    className={`shrink-0 rounded-lg p-2 ${group.background} ${group.textColor}`}
                  >
                    <Icon size={18} />
                  </div>

                  <span className="text-xs font-medium text-slate-600">
                    {group.name}
                  </span>

                </div>

                <p className="mt-3 text-xl font-bold tabular-nums text-slate-900">

                  {group.count}

                  <span className="ml-1 text-xs font-medium text-slate-400">
                    / {group.target}
                  </span>

                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* 데이터 로딩 상태 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-5 text-sm text-slate-500">

          <RefreshCw
            size={18}
            className="animate-spin"
          />

          금융 데이터를 수집하고 분석하는 중입니다...

        </div>
      )}

      {/* 데이터 오류 상태 */}
      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">

          <CircleAlert
            size={18}
            className="shrink-0"
          />

          <p>
            {error}

            {marketData &&
              " 이전 데이터를 표시합니다."}
          </p>

        </div>
      )}

      {/* 일부 데이터 수신 실패 */}
      {!error && failed.length > 0 && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-700">

          <CircleAlert
            size={18}
            className="shrink-0"
          />

          <p>
            일부 데이터 수신 실패:{" "}
            {failed.join(", ")}
          </p>

        </div>
      )}

      {marketData && (
        <>

          {/* 종합 시장 분석 */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <FileText size={24} />
              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  종합 시장 분석
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  MARKET SUMMARY
                </p>

              </div>

            </div>

            <div className="mt-5 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 sm:p-6">

              <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">

                <ChartNoAxesCombined size={19} />

                종합 시장 동향

              </div>

              <p className="mt-4 text-sm leading-8 text-slate-700 sm:text-base">

                {summary}

              </p>

            </div>

            {/* 환율 분석 요약 */}
            <div className="mt-4 rounded-xl bg-slate-50 p-5">

              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">

                <ArrowLeftRight size={18} />

                환율 시장 동향

              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">

                {exchangeAnalysis.description}

              </p>

            </div>

            <div className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-500">

              <Info
                size={16}
                className="shrink-0"
              />

              수집한 금융 데이터를 기반으로 자동 생성된
              규칙 기반 분석 결과입니다.

            </div>

          </section>

          {/* VIX 시장 변동성 위험도 */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">

                <ShieldAlert size={24} />

              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  시장 변동성 위험도
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  VIX VOLATILITY INDEX
                </p>

              </div>

            </div>

            {/* VIX 요약 카드 */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-5">

                <p className="flex items-center gap-2 text-sm text-slate-500">

                  <Activity size={18} />

                  현재 VIX 지수

                </p>

                <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">

                  {risk.value === null
                    ? "-"
                    : risk.value.toFixed(2)}

                  {risk.value !== null && (
                    <span className="ml-1 text-sm font-medium text-slate-400">
                      pt
                    </span>
                  )}

                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <p className="flex items-center gap-2 text-sm text-slate-500">

                  <ShieldAlert size={18} />

                  변동성 위험도

                </p>

                <p
                  className={`mt-3 text-3xl font-bold ${risk.color}`}
                >

                  {risk.status}

                </p>

              </div>

            </div>

            {/* 기존 위험도 게이지 */}
            <div className="mt-6 min-w-0">

              <RiskGauge risk={risk} />

            </div>

            {/* 위험도 분석 설명 */}
            <div className="mt-5 rounded-xl bg-slate-50 p-4">

              <p className="text-sm leading-relaxed text-slate-600">

                {risk.description}

              </p>

            </div>

            <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500">

              <Info
                size={15}
                className="shrink-0"
              />

              프로젝트 자체 분류 기준이며 공식 위험 등급은
              아닙니다.

            </div>

          </section>

          {/* 시장별 분석 */}
          <section className="mt-9">

            <div className="mb-5 flex items-center gap-3">

              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">

                <ChartNoAxesCombined size={24} />

              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  시장별 분석
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  MARKET BREAKDOWN
                </p>

              </div>

            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

              {analyses.map((analysis) => (
                <AnalysisCard
                  key={analysis.title}
                  analysis={analysis}
                />
              ))}

              {/* 환율 시장 분석 카드 */}
              <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6">

                <div className="flex items-start gap-3">

                  <div className="shrink-0 rounded-xl bg-green-50 p-3 text-green-600">

                    <ArrowLeftRight size={25} />

                  </div>

                  <div>

                    <h3 className="text-lg font-bold text-slate-900">
                      환율 시장
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      FOREIGN EXCHANGE
                    </p>

                  </div>

                </div>

                {/* 환율 시장 상태 */}
                <div className="mt-6">

                  <p className="text-sm text-slate-500">
                    시장 분석 결과
                  </p>

                  <p
                    className={`mt-2 text-2xl font-bold ${exchangeAnalysis.color}`}
                  >

                    {exchangeAnalysis.status}

                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-500">

                    {exchangeAnalysis.description}

                  </p>

                </div>

                {/* 달러 환율 */}
                <div className="mt-5 border-t border-slate-100 pt-5">

                  <p className="flex items-center gap-2 text-sm text-slate-500">

                    <DollarSign size={17} />

                    현재 달러 환율

                  </p>

                  <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">

                    {dollar?.price != null &&
                    Number.isFinite(dollar.price)
                      ? `${formatPrice(dollar.price)}원`
                      : "-"}

                  </p>

                  <div className="mt-3 flex items-center gap-2">

                    <span
                      className={`flex items-center gap-1 text-sm font-bold ${getRateColor(
                        dollar?.changeRate ?? null
                      )}`}
                    >

                      <DollarRateIcon size={18} />

                      {formatRate(
                        dollar?.changeRate ?? null
                      )}

                    </span>

                    <span className="text-xs text-slate-400">
                      전일 대비
                    </span>

                  </div>

                </div>

                {/* 기준 환율 */}
                <div className="mt-5 rounded-xl bg-green-50 p-4">

                  <p className="text-xs font-semibold text-green-700">
                    적용 환율
                  </p>

                  <p className="mt-2 text-lg font-bold text-green-700">
                    USD / KRW
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-green-600">
                    미국 달러 1단위에 대한 원화 환율
                  </p>

                </div>

                <div className="mt-auto pt-5">

                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-xs text-slate-500">

                    <Database size={15} />

                    USD/KRW 환율 기준

                  </div>

                </div>

              </article>

            </div>

          </section>

          {/* 기존 금융시장 등락률 비교 그래프 */}
          <MarketComparison
            marketData={marketData}
            analyses={analyses}
          />

        </>
      )}

      {/* 데이터 이용 안내 */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-slate-100 p-3 text-slate-600">

            <Info size={23} />

          </div>

          <div>

            <h2 className="font-bold text-slate-900">
              데이터 및 분석 기준 안내
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              DATA & ANALYSIS INFORMATION
            </p>

          </div>

        </div>

        <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-500">

          <p>
            • 데이터 출처: Upbit, Yahoo Finance
          </p>

          <p>
            • 시장 분석은 수집한 금융 데이터의
            등락률을 기반으로 수행됩니다.
          </p>

          <p>
            • 평균 등락률은 유효한 등락률의
            단순 산술평균입니다.
          </p>

          <p>
            • 상승·하락·보합 비율은 유효한
            등락률이 존재하는 분석 대상을 기준으로
            계산합니다.
          </p>

          <p>
            • 시장별 거래시간 및 시세 기준 시간은
            서로 다를 수 있습니다.
          </p>

          <p>
            • VIX 위험도는 프로젝트 자체 분류 기준이며
            공식 위험 등급이 아닙니다.
          </p>

          <p>
            • 분석 결과는 투자 추천이나 미래 가격
            예측이 아닙니다.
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
