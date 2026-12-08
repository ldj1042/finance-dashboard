// 시장 분석에 필요한 공통 데이터 타입
export type MarketItem = {
  symbol: string;
  name: string;
  price: number;
  changeRate: number | null;
};

// 시장 분석 결과 타입
export type AnalysisResult = {
  title: string;
  status: string;
  description: string;
  color: string;
  averageChange: number | null;
  rising: number;
  falling: number;
  unchanged: number;
  total: number;
};

// VIX 위험도 분석 결과 타입
export type RiskResult = {
  level: number;
  status: string;
  description: string;
  color: string;
  value: number | null;
};

// 유효한 숫자 확인
function isValidNumber(
  value: unknown
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

// 평균 등락률 계산
export function calculateAverageChange(
  items: MarketItem[]
): number | null {
  const rates = items
    .map((item) => item.changeRate)
    .filter(isValidNumber);

  if (rates.length === 0) {
    return null;
  }

  return (
    rates.reduce((sum, rate) => sum + rate, 0) /
    rates.length
  );
}

// 시장별 상승 및 하락 분석
export function analyzeMarket(
  title: string,
  items: MarketItem[]
): AnalysisResult {
  const validItems = items.filter((item) =>
    isValidNumber(item.changeRate)
  );

  const averageChange =
    calculateAverageChange(validItems);

  const rising = validItems.filter(
    (item) => Number(item.changeRate) > 0
  ).length;

  const falling = validItems.filter(
    (item) => Number(item.changeRate) < 0
  ).length;

  const unchanged = validItems.filter(
    (item) => item.changeRate === 0
  ).length;

  const total = validItems.length;

  let status = "데이터 없음";
  let description =
    "시장 분석에 필요한 데이터가 부족합니다.";

  let color = "text-slate-500";

  if (averageChange !== null) {
    const summary =
      `상승 ${rising}개, 하락 ${falling}개, ` +
      `보합 ${unchanged}개이며 ` +
      `평균 등락률은 ${averageChange.toFixed(2)}%입니다.`;

    if (
      averageChange >= 0.5 &&
      rising > total / 2
    ) {
      status = "상승세";
      color = "text-red-600";

      description =
        `${title}의 주요 지표가 상승하고 있습니다. ` +
        summary;
    } else if (
      averageChange <= -0.5 &&
      falling > total / 2
    ) {
      status = "하락세";
      color = "text-blue-600";

      description =
        `${title}의 주요 지표가 하락하고 있습니다. ` +
        summary;
    } else if (
      Math.abs(averageChange) < 0.5 &&
      !(rising > 0 && falling > 0)
    ) {
      status = "보합세";
      color = "text-slate-600";

      description =
        `${title}의 평균 변동 폭이 작습니다. ` +
        summary;
    } else {
      status = "혼조세";
      color = "text-amber-600";

      description =
        `${title}의 방향성이 뚜렷하지 않습니다. ` +
        summary;
    }
  }

  return {
    title,
    status,
    description,
    color,
    averageChange,
    rising,
    falling,
    unchanged,
    total,
  };
}

// VIX 기반 시장 변동성 분석
export function analyzeRisk(
  vix: number | null
): RiskResult {
  if (!isValidNumber(vix) || vix < 0) {
    return {
      level: -1,
      status: "데이터 없음",
      description:
        "VIX 지수 데이터를 가져오지 못했습니다.",
      color: "text-slate-500",
      value: null,
    };
  }

  if (vix < 15) {
    return {
      level: 0,
      status: "안정",
      description:
        "미국 주식시장의 예상 변동성이 낮은 상태입니다.",
      color: "text-green-600",
      value: vix,
    };
  }

  if (vix < 20) {
    return {
      level: 1,
      status: "보통",
      description:
        "미국 주식시장의 예상 변동성이 일반적인 수준입니다.",
      color: "text-yellow-600",
      value: vix,
    };
  }

  if (vix < 30) {
    return {
      level: 2,
      status: "주의",
      description:
        "미국 주식시장의 예상 변동성이 높아진 상태입니다.",
      color: "text-orange-600",
      value: vix,
    };
  }

  return {
    level: 3,
    status: "위험",
    description:
      "미국 주식시장의 예상 변동성이 높은 상태입니다.",
    color: "text-red-600",
    value: vix,
  };
}

// 원화 대비 달러 환율 분석
export function analyzeExchange(
  dollar: MarketItem | undefined
) {
  if (
    !dollar ||
    !isValidNumber(dollar.changeRate)
  ) {
    return {
      status: "데이터 없음",
      description:
        "달러 환율 데이터를 가져오지 못했습니다.",
      color: "text-slate-500",
    };
  }

  const rate = dollar.changeRate;

  if (rate > 0) {
    return {
      status: "달러 강세",
      description:
        `원화 대비 달러 환율이 ` +
        `${rate.toFixed(2)}% 상승했습니다.`,
      color: "text-red-600",
    };
  }

  if (rate < 0) {
    return {
      status: "달러 약세",
      description:
        `원화 대비 달러 환율이 ` +
        `${Math.abs(rate).toFixed(2)}% 하락했습니다.`,
      color: "text-blue-600",
    };
  }

  return {
    status: "보합세",
    description:
      "원화 대비 달러 환율의 변화가 없습니다.",
    color: "text-slate-600",
  };
}

// 등락률 비교 그래프 데이터 생성
export function createComparisonData(
  items: MarketItem[]
) {
  return items
    .filter((item) =>
      isValidNumber(item.changeRate)
    )
    .map((item) => ({
      name: item.name,
      changeRate: Number(item.changeRate),
    }))
    .sort(
      (a, b) => b.changeRate - a.changeRate
    );
}

// 종합 시장 분석 문구 생성
export function createMarketSummary(
  analyses: AnalysisResult[],
  risk: RiskResult
): string {
  const messages = analyses
    .filter(
      (analysis) =>
        analysis.averageChange !== null
    )
    .map(
      (analysis) =>
        `${analysis.title}은(는) ` +
        `${analysis.status}입니다.`
    );

  if (messages.length === 0) {
    messages.push(
      "종합 시장 분석에 필요한 데이터가 부족합니다."
    );
  }

  if (risk.value !== null) {
    messages.push(
      `VIX 지수는 ${risk.value.toFixed(2)}이며, ` +
      `변동성 위험도는 '${risk.status}' 단계입니다.`
    );
  } else {
    messages.push(
      "현재 시장 변동성 위험도를 확인할 수 없습니다."
    );
  }

  return messages.join(" ");
}