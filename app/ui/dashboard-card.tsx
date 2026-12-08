
import Link from "next/link";

import {
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
  type LucideIcon,
} from "lucide-react";

type DashboardCardProps = {
  title: string;
  value: string;
  changeRate?: number | null;
  status?: string;
  statusColor?: string;
  description: string;
  href: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
};

export default function DashboardCard({
  title,
  value,
  changeRate,
  status,
  statusColor,
  description,
  href,
  icon: Icon,
  iconColor,
  iconBackground,
}: DashboardCardProps) {

  // 등락률에 따른 색상 설정
  const rateColor =
    changeRate == null
      ? "text-slate-500"
      : changeRate > 0
        ? "text-red-600"
        : changeRate < 0
          ? "text-blue-600"
          : "text-slate-500";

  // 등락률에 따른 아이콘 설정
  const RateIcon =
    changeRate == null
      ? Minus
      : changeRate > 0
        ? TrendingUp
        : changeRate < 0
          ? TrendingDown
          : Minus;

  return (
    <Link
      href={href}
      className="
        group flex min-w-0 flex-col
        rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm
        transition-all duration-200
        hover:-translate-y-1
        hover:border-blue-200
        hover:shadow-lg
        sm:p-6
      "
    >
      {/* 금융지표 아이콘 */}
      <div className="flex items-center justify-between">

        <div
          className={`
            flex h-12 w-12 items-center
            justify-center rounded-xl
            ${iconBackground}
            ${iconColor}
          `}
        >
          <Icon size={24} />
        </div>

        <ArrowUpRight
          size={20}
          className="text-slate-300 transition-colors group-hover:text-blue-600"
        />

      </div>

      {/* 금융지표 이름 */}
      <p className="mt-5 text-sm font-medium text-slate-500">
        {title}
      </p>

      {/* 현재 가격 및 지수 */}
      <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
        {value}
      </p>

      {/* 등락률 또는 위험도 */}
      {status !== undefined ? (
        <p
          className={`mt-3 text-sm font-semibold ${
            statusColor ?? "text-slate-600"
          }`}
        >
          {status}
        </p>
      ) : (
        <div
          className={`mt-3 flex items-center gap-2 text-sm font-semibold ${rateColor}`}
        >
          <RateIcon size={17} />

          <span>
            {changeRate == null
              ? "등락률 정보 없음"
              : `${changeRate > 0 ? "+" : ""}${changeRate.toFixed(2)}%`}
          </span>
        </div>
      )}

      {/* 상세 페이지 이동 */}
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">

          <p className="text-xs font-medium text-slate-500 transition-colors group-hover:text-blue-600">
            {description}
          </p>

          <span
            className="text-lg text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-600"
            aria-hidden="true"
          >
            →
          </span>

        </div>
      </div>

    </Link>
  );
}
