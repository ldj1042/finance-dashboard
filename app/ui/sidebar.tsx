
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  LayoutDashboard,
  Bitcoin,
  ChartCandlestick,
  ArrowLeftRight,
  Landmark,
  ChartNoAxesCombined,
  TrendingUp,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

const links = [
  {
    name: "대시보드",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "암호화폐",
    href: "/crypto",
    icon: Bitcoin,
  },
  {
    name: "주식시장",
    href: "/stocks",
    icon: ChartCandlestick,
  },
  {
    name: "환율 정보",
    href: "/exchange",
    icon: ArrowLeftRight,
  },
  {
    name: "경제지표",
    href: "/economy",
    icon: Landmark,
  },
  {
    name: "시장 분석",
    href: "/analysis",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside
      className="
        sticky top-0 z-40
        w-full shrink-0
        bg-slate-900 text-white
        lg:h-screen lg:w-64
        lg:overflow-y-auto
      "
    >
      <div className="flex h-full flex-col">

        {/* 서비스 로고 */}
        <div className="flex items-center justify-between p-5">

          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
              <TrendingUp size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Smart Finance
              </h2>

              <p className="text-[10px] tracking-wider text-slate-400">
                FINANCIAL DASHBOARD
              </p>
            </div>
          </Link>

          {/* 모바일 메뉴 버튼 */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
            aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={isOpen}
            aria-controls="sidebar-navigation"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* 메뉴 영역 */}
        <div
          id="sidebar-navigation"
          className={`${
            isOpen ? "flex" : "hidden"
          } flex-1 flex-col px-4 pb-5 lg:flex`}
        >
          <div className="mb-5 border-t border-slate-800" />

          <p className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-slate-500">
            MARKET OVERVIEW
          </p>

          <nav
            aria-label="주 메뉴"
            className="flex flex-col gap-2"
          >
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    group flex items-center gap-3
                    rounded-xl px-3 py-3
                    text-sm font-medium
                    transition-colors duration-200
                    ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }
                  `}
                >
                  <Icon size={20} className="shrink-0" />

                  <span className="flex-1">
                    {link.name}
                  </span>

                  {isActive && (
                    <ChevronRight size={16} />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 하단 프로젝트 정보 */}
          <div className="mt-auto pt-8">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">

              <p className="text-xs font-semibold text-slate-200">
                Smart Finance v1.0
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                지능사물인터넷 기말 프로젝트
              </p>

              <div className="my-3 border-t border-slate-700" />

              <p className="text-[11px] text-slate-400">
                DATA PROVIDERS
              </p>

              <p className="mt-1 text-xs text-slate-300">
                Upbit · Yahoo Finance
              </p>

            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
