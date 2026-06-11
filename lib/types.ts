// 분석 결과 도메인 타입 — 리포트 방식(표지·재무·차트·리스크·종합) 구조를 그대로 반영

export interface FinancialRow {
  label: string; // 예: 매출 / 영업이익 / 순이익
  value: string; // 예: "333.6조" (단위 포함)
  note?: string; // 예: "AI 추정(미검증)"
}

export interface ChartPoint {
  label: string; // 예: "t-9" 또는 날짜
  value: number; // 상대 지수(인덱스) — 실제 시세 아님
}

export interface RiskItem {
  title: string;
  severity: "상" | "중" | "하";
  detail: string;
}

export interface Summary {
  headline: string;
  entry: string; // 진입 참고 (조건부 시나리오)
  target: string; // 목표 참고
  stop: string; // 손절 참고
  rr: string; // 손익비
  horizon: string; // 예상 보유기간
}

export interface Analysis {
  name: string;
  code?: string;
  asOf: string;
  overview: string; // 기업 개요
  financials: FinancialRow[]; // 재무 하이라이트
  financialComment?: string;
  chart: {
    points: ChartPoint[]; // AI 생성 예시 추세 (실제 시세 아님)
    support?: string;
    resistance?: string;
    trendComment?: string;
  };
  risks: RiskItem[]; // 리스크 요약
  summary: Summary; // 종합의견
  sentiment?: string; // 시장 심리 1줄
  disclaimer: string;
  sources?: string[];
}
