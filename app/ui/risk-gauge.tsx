
"use client";

import {
  Gauge,
  ShieldCheck,
  Shield,
  ShieldAlert,
  ShieldX,
  CircleCheck,
  Info,
} from "lucide-react";

import type { RiskResult } from "../lib/market-analysis";

// 위험도 구간 설정
const levels = [
  {
    name: "안정",
    range: "15 미만",
    min: 0,
    max: 15,
    stroke: "#22c55e",
    color: "text-green-600",
    background: "bg-green-50",
    border: "border-green-500",
    icon: ShieldCheck,
  },
  {
    name: "보통",
    range: "15 이상 ~ 20 미만",
    min: 15,
    max: 20,
    stroke: "#eab308",
    color: "text-yellow-600",
    background: "bg-yellow-50",
    border: "border-yellow-500",
    icon: Shield,
  },
  {
    name: "주의",
    range: "20 이상 ~ 30 미만",
    min: 20,
    max: 30,
    stroke: "#f97316",
    color: "text-orange-600",
    background: "bg-orange-50",
    border: "border-orange-500",
    icon: ShieldAlert,
  },
  {
    name: "위험",
    range: "30 이상",
    min: 30,
    max: 60,
    stroke: "#ef4444",
    color: "text-red-600",
    background: "bg-red-50",
    border: "border-red-500",
    icon: ShieldX,
  },
];

// SVG 게이지 설정
const CENTER_X = 200;
const CENTER_Y = 175;
const RADIUS = 140;
const MAX_VALUE = 60;

// 게이지 좌표 계산
function getPoint(value: number, radius: number) {
  const angle = (value / MAX_VALUE) * Math.PI;

  return {
    x: Number(
      (CENTER_X - radius * Math.cos(angle)).toFixed(4)
    ),
    y: Number(
      (CENTER_Y - radius * Math.sin(angle)).toFixed(4)
    ),
  };
}

// 반원형 구간 생성
function createArc(
  start: number,
  end: number,
  radius: number
) {
  const startPoint = getPoint(start, radius);
  const endPoint = getPoint(end, radius);

  return `
    M ${startPoint.x} ${startPoint.y}
    A ${radius} ${radius} 0 0 1
    ${endPoint.x} ${endPoint.y}
  `;
}

export default function RiskGauge({
  risk,
}: {
  risk: RiskResult;
}) {
  // 유효한 VIX 데이터 확인
  const hasValue =
    risk.value !== null &&
    Number.isFinite(risk.value) &&
    risk.value >= 0;

  // 실제 VIX 값
  const value = hasValue
    ? (risk.value as number)
    : 0;

  // 게이지 표시 범위: 0 ~ 60
  const gaugeValue = Math.min(
    Math.max(value, 0),
    MAX_VALUE
  );

  // 현재 위험도 단계
  const currentLevel = hasValue
    ? levels.find(
        (_, index) => index === risk.level
      )
    : undefined;

  // 현재 위험도 아이콘
  const RiskIcon = currentLevel?.icon ?? Gauge;

  // 바늘 끝 좌표
  const needle = getPoint(gaugeValue, 115);

  // 게이지 눈금
  const ticks = [0, 15, 20, 30, 60];

  return (
    <div className="mt-6 min-w-0">

      {/* 게이지 영역 */}
      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:p-6">

        {/* 게이지 제목 */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">

              <Gauge size={23} />

            </div>

            <div>

              <h3 className="font-bold text-slate-900">
                VIX 위험도 게이지
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                MARKET VOLATILITY GAUGE
              </p>

            </div>

          </div>

          {currentLevel && (
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${currentLevel.background} ${currentLevel.color}`}
            >

              <RiskIcon size={16} />

              {risk.status}

            </div>
          )}

        </div>

        {hasValue ? (
          <>

            {/* 반원형 게이지 */}
            <div className="mx-auto mt-6 w-full max-w-[480px]">

              <svg
                viewBox="0 0 400 245"
                className="h-auto w-full overflow-visible"
                role="img"
                aria-label={`현재 VIX 지수 ${value.toFixed(
                  2
                )}, 위험도 ${risk.status}`}
              >

                {/* 게이지 배경 */}
                <path
                  d={createArc(0, 60, RADIUS)}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="26"
                  strokeLinecap="round"
                />

                {/* 위험도별 색상 구간 */}
                {levels.map((level) => (
                  <path
                    key={level.name}
                    d={createArc(
                      level.min,
                      level.max,
                      RADIUS
                    )}
                    fill="none"
                    stroke={level.stroke}
                    strokeWidth="24"
                  />
                ))}

                {/* 구간 구분선 */}
                {[15, 20, 30].map((tick) => {
                  const inner = getPoint(
                    tick,
                    RADIUS - 12
                  );

                  const outer = getPoint(
                    tick,
                    RADIUS + 12
                  );

                  return (
                    <line
                      key={tick}
                      x1={inner.x}
                      y1={inner.y}
                      x2={outer.x}
                      y2={outer.y}
                      stroke="#f8fafc"
                      strokeWidth="3"
                    />
                  );
                })}

                {/* 게이지 눈금 */}
                {ticks.map((tick) => {
                  const point = getPoint(
                    tick,
                    RADIUS + 28
                  );

                  return (
                    <text
                      key={tick}
                      x={point.x}
                      y={point.y + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="500"
                      fill="#64748b"
                    >
                      {tick === 60 ? "60+" : tick}
                    </text>
                  );
                })}

                {/* 게이지 바늘 */}
                <line
                  x1={CENTER_X}
                  y1={CENTER_Y}
                  x2={needle.x}
                  y2={needle.y}
                  stroke="#1e293b"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />

                {/* 바늘 중심 */}
                <circle
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  r="11"
                  fill="#1e293b"
                />

                <circle
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  r="4"
                  fill="#ffffff"
                />

                {/* 현재 VIX 값 */}
                <text
                  x={CENTER_X}
                  y="213"
                  textAnchor="middle"
                  fontSize="32"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {value.toFixed(2)}
                </text>

                {/* 현재 위험도 상태 */}
                <text
                  x={CENTER_X}
                  y="237"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={
                    currentLevel?.stroke ?? "#64748b"
                  }
                >
                  {risk.status}
                </text>

              </svg>

            </div>

            {/* 게이지 하단 설명 */}
            <div className="mt-3 text-center">

              <p className="text-xs text-slate-500">
                현재 VIX 변동성 지수 기준
              </p>

            </div>

          </>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl bg-white px-4 py-10 text-slate-400">

            <Gauge size={36} />

            <p className="mt-3 text-sm">
              VIX 지수 데이터가 없습니다.
            </p>

          </div>
        )}

      </div>

      {/* 위험도 단계별 설명 */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">

        {levels.map((level, index) => {
          const Icon = level.icon;

          const isCurrent =
            hasValue && risk.level === index;

          return (
            <div
              key={level.name}
              className={`relative flex min-w-0 flex-col items-center rounded-xl border-2 p-4 text-center transition-all ${
                level.background
              } ${
                isCurrent
                  ? `${level.border} shadow-sm`
                  : "border-transparent"
              }`}
            >

              {/* 위험도 아이콘 */}
              <Icon
                size={24}
                className={level.color}
              />

              {/* 위험도 이름 */}
              <p
                className={`mt-3 font-bold ${level.color}`}
              >
                {level.name}
              </p>

              {/* 위험도 범위 */}
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {level.range}
              </p>

              {/* 현재 위험 단계 */}
              <div className="mt-auto pt-3">

                {isCurrent ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-semibold ${level.color}`}
                  >

                    <CircleCheck size={13} />

                    현재 단계

                  </span>
                ) : (
                  <span className="block h-6" />
                )}

              </div>

            </div>
          );
        })}

      </div>

      {/* 게이지 이용 안내 */}
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-4">

        <Info
          size={17}
          className="mt-0.5 shrink-0 text-slate-400"
        />

        <div className="space-y-1 text-xs leading-relaxed text-slate-500">

          <p>
            VIX 지수는 미국 주식시장의 향후 30일
            기대 변동성을 나타내는 지표입니다.
          </p>

          <p>
            위험도 구간은 프로젝트 자체 분류 기준이며
            공식 위험 등급이 아닙니다.
          </p>

          <p>
            VIX가 60 이상이면 바늘은 게이지의
            오른쪽 끝에 표시되며 실제 지수 값은
            그대로 표시됩니다.
          </p>

        </div>

      </div>

    </div>
  );
}
