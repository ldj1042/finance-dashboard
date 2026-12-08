

"use client";

import { useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import {
  ChartNoAxesCombined,
  Bitcoin,
  CandlestickChart,
  ChartLine,
  ArrowLeftRight,
  Landmark,
  TrendingUp,
  TrendingDown,
  Minus,
  Database,
  Info,
  ChartBar,
} from "lucide-react";

import {
  createComparisonData,
  type AnalysisResult,
} from "../lib/market-analysis";

import type { MarketData } from "../lib/market-data";

// 금융시장 카테고리
const categories = [
  {
    key: "markets",
    name: "시장별",
    icon: ChartNoAxesCombined,
  },
  {
    key: "crypto",
    name: "암호화폐",
    icon: Bitcoin,
  },
  {
    key: "stocks",
    name: "주식",
    icon: CandlestickChart,
  },
  {
    key: "indices",
    name: "시장 지수",
    icon: ChartLine,
  },
  {
    key: "exchanges",
    name: "환율",
    icon: ArrowLeftRight,
  },
  {
    key: "economy",
    name: "경제지표",
    icon: Landmark,
  },
] as const;

type Category = (typeof categories)[number]["key"];

// 등락률 표시
function formatRate(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

// 등락률에 따른 색상
function getRateColor(value: number) {
  if (value > 0) return "#dc2626";
  if (value < 0) return "#2563eb";

  return "#94a3b8";
}

export default function MarketComparison({
  marketData,
  analyses,
}: {
  marketData: MarketData;
  analyses: AnalysisResult[];
}) {
  const [category, setCategory] =
    useState<Category>("markets");

  // 선택한 카테고리 데이터 생성
  const rawData =
    category === "markets"
      ? analyses
          .filter(
            (item) => item.averageChange !== null
          )
          .map((item) => ({
            name: item.title,
            changeRate: Number(item.averageChange),
          }))
      : createComparisonData(marketData[category]);

  // 유효한 데이터만 표시하고 등락률 순으로 정렬
  const chartData = rawData
    .filter((item) =>
      Number.isFinite(item.changeRate)
    )
    .sort(
      (a, b) => b.changeRate - a.changeRate
    );

  // 선택된 카테고리
  const selectedCategory =
    categories.find(
      (item) => item.key === category
    ) ?? categories[0];

  const CategoryIcon = selectedCategory.icon;

  // 상승, 하락, 보합 개수 계산
  const rising = chartData.filter(
    (item) => item.changeRate > 0
  ).length;

  const falling = chartData.filter(
    (item) => item.changeRate < 0
  ).length;

  const unchanged = chartData.filter(
    (item) => item.changeRate === 0
  ).length;

  // 최고 상승 항목
  const best =
    chartData.length > 0 &&
    chartData[0].changeRate > 0
      ? chartData[0]
      : null;

  // 최대 하락 항목
  const worst =
    chartData.length > 0 &&
    chartData[chartData.length - 1].changeRate < 0
      ? chartData[chartData.length - 1]
      : null;

  // 그래프 좌우 범위 계산
  const maxValue = Math.max(
    0.5,
    ...chartData.map(
      (item) => Math.abs(item.changeRate)
    )
  );

  const axisMax = Math.ceil(maxValue * 1.2);

  // 데이터 개수에 따른 그래프 높이
  const chartHeight = Math.max(
    280,
    chartData.length * 54 + 50
  );

  return (
    <section className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

      {/* 그래프 제목 */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ChartNoAxesCombined size={24} />
          </div>

          <div>
            <p className="text-xs font-bold tracking-wider text-blue-600">
              MARKET PERFORMANCE
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              금융시장 등락률 비교
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              금융 데이터의 상승 및 하락 비교
            </p>
          </div>

        </div>

      </div>

      {/* 카테고리 선택 버튼 */}
      <div className="mt-6 flex flex-wrap gap-2">

        {categories.map((item) => {
          const Icon = item.icon;
          const isSelected = category === item.key;

          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setCategory(item.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                isSelected
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Icon size={17} />

              {item.name}
            </button>
          );
        })}

      </div>

      {/* 현재 선택된 카테고리 */}
      <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">

        <div className="rounded-lg bg-white p-3 text-blue-600 shadow-sm">
          <CategoryIcon size={22} />
        </div>

        <div>
          <p className="font-bold text-slate-900">
            {selectedCategory.name} 등락률 비교
          </p>

          <p className="mt-1 text-xs text-slate-500">
            등락률이 높은 순서대로 표시합니다.
          </p>
        </div>

      </div>

      {/* 비교 대상 및 등락 통계 */}
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">

        {/* 비교 대상 */}
        <div className="rounded-xl bg-slate-50 p-4">

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Database size={17} />
            비교 대상
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {chartData.length}
            <span className="ml-1 text-sm">개</span>
          </p>

        </div>

        {/* 상승 개수 */}
        <div className="rounded-xl bg-red-50 p-4">

          <div className="flex items-center gap-2 text-sm text-red-500">
            <TrendingUp size={17} />
            상승
          </div>

          <p className="mt-3 text-2xl font-bold text-red-600">
            {rising}
            <span className="ml-1 text-sm">개</span>
          </p>

        </div>

        {/* 하락 개수 */}
        <div className="rounded-xl bg-blue-50 p-4">

          <div className="flex items-center gap-2 text-sm text-blue-500">
            <TrendingDown size={17} />
            하락
          </div>

          <p className="mt-3 text-2xl font-bold text-blue-600">
            {falling}
            <span className="ml-1 text-sm">개</span>
          </p>

        </div>

        {/* 보합 개수 */}
        <div className="rounded-xl bg-slate-100 p-4">

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Minus size={17} />
            보합
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-700">
            {unchanged}
            <span className="ml-1 text-sm">개</span>
          </p>

        </div>

      </div>

      {/* 그래프 범례 */}
      <div className="mt-6 flex flex-wrap justify-end gap-4 text-xs">

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-red-600" />
          <span className="text-slate-600">
            상승
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-blue-600" />
          <span className="text-slate-600">
            하락
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-slate-400" />
          <span className="text-slate-600">
            보합
          </span>
        </div>

      </div>

      {/* 등락률 비교 그래프 */}
      {chartData.length > 0 ? (
        <div
          className="mt-4 w-full min-w-0"
          style={{ height: chartHeight }}
        >

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 10,
                right: 16,
                left: 0,
                bottom: 10,
              }}
            >

              {/* 그래프 격자 */}
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                horizontal={false}
              />

              {/* 가로축 */}
              <XAxis
                type="number"
                domain={[-axisMax, axisMax]}
                tickCount={5}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
                axisLine={{
                  stroke: "#e2e8f0",
                }}
                tickLine={false}
                tickFormatter={(value) =>
                  `${value}%`
                }
              />

              {/* 세로축 */}
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{
                  fontSize: 11,
                  fill: "#475569",
                }}
                axisLine={false}
                tickLine={false}
                interval={0}
              />

              {/* 그래프 툴팁 */}
              <Tooltip
                cursor={{
                  fill: "#f8fafc",
                }}
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  boxShadow:
                    "0 8px 20px rgba(15, 23, 42, 0.08)",
                  padding: "12px 16px",
                  fontSize: "13px",
                }}
                labelStyle={{
                  color: "#64748b",
                  marginBottom: "6px",
                }}
                formatter={(value) => [
                  formatRate(Number(value)),
                  "등락률",
                ]}
              />

              {/* 등락률 0% 기준선 */}
              <ReferenceLine
                x={0}
                stroke="#94a3b8"
                strokeWidth={1.5}
              />

              {/* 등락률 막대 */}
              <Bar
                dataKey="changeRate"
                name="등락률"
                barSize={28}
                radius={4}
                isAnimationActive={false}
              >

                {chartData.map((item, index) => (
                  <Cell
                    key={`${item.name}-${index}`}
                    fill={getRateColor(
                      item.changeRate
                    )}
                  />
                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-12">

          <ChartBar
            size={36}
            className="text-slate-400"
          />

          <p className="mt-4 text-sm text-slate-500">
            비교할 수 있는 금융 데이터가 없습니다.
          </p>

        </div>
      )}

      {/* 최고 상승 및 최대 하락 항목 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* 최고 상승 항목 */}
        <div className="rounded-xl border border-red-100 bg-red-50/50 p-5">

          <div className="flex items-center gap-2 text-sm font-semibold text-red-600">

            <TrendingUp size={18} />

            최고 상승 항목

          </div>

          <p className="mt-3 text-lg font-bold text-slate-900">
            {best?.name ?? "상승 항목 없음"}
          </p>

          <p className="mt-2 text-2xl font-bold text-red-600">
            {best
              ? formatRate(best.changeRate)
              : "-"}
          </p>

        </div>

        {/* 최대 하락 항목 */}
        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-5">

          <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">

            <TrendingDown size={18} />

            최대 하락 항목

          </div>

          <p className="mt-3 text-lg font-bold text-slate-900">
            {worst?.name ?? "하락 항목 없음"}
          </p>

          <p className="mt-2 text-2xl font-bold text-blue-600">
            {worst
              ? formatRate(worst.changeRate)
              : "-"}
          </p>

        </div>

      </div>

      {/* 그래프 이용 안내 */}
      <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-slate-400"
        />

        <div className="space-y-2 text-xs leading-relaxed text-slate-500">

          <p>
            시장별 등락률은 분석 대상의 단순
            산술평균입니다.
          </p>

          <p>
            상승은 빨간색, 하락은 파란색으로
            표시하며 등락률이 0%인 항목은
            보합으로 분류합니다.
          </p>

          <p>
            각 금융 데이터의 거래시간 및 시세
            기준은 서로 다를 수 있습니다.
          </p>

          <p>
            카테고리에 따라 그래프의 가로축
            범위가 달라질 수 있습니다.
          </p>

        </div>

      </div>

      {/* 데이터 출처 */}
      <div className="mt-5 border-t border-slate-100 pt-4">

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">

          <span>
            데이터 출처: Upbit, Yahoo Finance
          </span>

          <span className="flex items-center gap-1">
            <Database size={14} />
            유효 비교 데이터: {chartData.length}개
          </span>

        </div>

      </div>

    </section>
  );
}
