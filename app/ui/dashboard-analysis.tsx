"use client";

import Link from "next/link";

import {
  analyzeMarket,
  analyzeRisk,
  analyzeExchange,
  createMarketSummary,
} from "../lib/market-analysis";

import type { MarketData } from "../lib/market-data";

import RiskGauge from "./risk-gauge";
import MarketComparison from "./market-comparison";

export default function DashboardAnalysis({
  marketData,
}: {
  marketData: MarketData;
}) {
  // 통합 금융 데이터
  const {
    crypto,
    stocks,
    indices,
    exchanges,
    economy,
  } = marketData;

  // 국내 주식시장
  const domesticIndices = indices.filter(
    (item) =>
      ["^KS11", "^KQ11"].includes(item.symbol)
  );

  // 미국 주식시장
  const overseasIndices = indices.filter(
    (item) =>
      ["^IXIC", "^GSPC", "^DJI"].includes(item.symbol)
  );

  // 원자재 시장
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
  const analyses = [
    analyzeMarket("암호화폐 시장", crypto),
    analyzeMarket("국내 주식시장", domesticIndices),
    analyzeMarket("미국 주식시장", overseasIndices),
    analyzeMarket("주요 개별 주식", stocks),
    analyzeMarket("원자재 시장", commodities),
  ];

  // 환율 및 위험도 분석
  const exchangeAnalysis = analyzeExchange(dollar);
  const risk = analyzeRisk(vix?.price ?? null);

  // 종합 분석 문구 생성
  const summary = createMarketSummary(
    analyses,
    risk
  );

  return (
    <>
      {/* 종합 시장 분석 */}
      <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          종합 시장 분석
        </h2>

        <div className="mt-5 rounded-lg bg-slate-50 p-5">
          <p className="leading-relaxed text-slate-700">
            {summary}
          </p>

          <p className="mt-3 leading-relaxed text-slate-700">
            {exchangeAnalysis.description}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            금융 데이터 기반 규칙 기반 자동 분석
          </p>

          <Link
            href="/analysis"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            상세 분석 보기 →
          </Link>
        </div>
      </section>

      {/* VIX 변동성 위험도 */}
      <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          시장 변동성 위험도
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          VIX 변동성 지수 기준
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-sm text-slate-500">
              현재 VIX 지수
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {risk.value === null
                ? "-"
                : risk.value.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              변동성 위험도
            </p>

            <p
              className={`mt-2 text-3xl font-bold ${risk.color}`}
            >
              {risk.status}
            </p>
          </div>
        </div>

        <RiskGauge risk={risk} />

        <p className="mt-5 text-sm text-slate-600">
          {risk.description}
        </p>

        <p className="mt-3 text-xs text-slate-500">
          프로젝트 자체 분류 기준이며 공식 위험 등급은 아닙니다.
        </p>
      </section>

      {/* 금융시장 등락률 비교 */}
      <MarketComparison
        marketData={marketData}
        analyses={analyses}
      />
    </>
  );
}