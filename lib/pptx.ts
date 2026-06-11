import pptxgen from "pptxgenjs";
import type { Analysis } from "./types";

const KB_YELLOW = "FFBC00";
const INK = "333333";
const GRAY = "777777";
const LIGHT = "F4F4F2";

// 분석 JSON → PPTX(nodebuffer). 슬라이드: 표지·개요·재무·차트·리스크·종합
export async function buildPptx(a: Analysis): Promise<Buffer> {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: "WIDE", width: 13.333, height: 7.5 });
  pptx.layout = "WIDE";
  const FONT = "Malgun Gothic";

  const title = (slide: pptxgen.Slide, text: string) => {
    slide.addShape("rect", { x: 0.6, y: 0.5, w: 0.13, h: 0.5, fill: { color: KB_YELLOW }, line: { type: "none" } });
    slide.addText(text, { x: 0.85, y: 0.45, w: 11.8, h: 0.6, fontFace: FONT, fontSize: 24, bold: true, color: INK, valign: "middle" });
    slide.addShape("line", { x: 0.6, y: 1.15, w: 12.1, h: 0, line: { color: "DDDDDD", width: 1 } });
  };
  const footer = (slide: pptxgen.Slide, text: string) =>
    slide.addText(text, { x: 0.6, y: 7.0, w: 12.1, h: 0.35, fontFace: FONT, fontSize: 9, color: GRAY });

  // 1) 표지
  const s1 = pptx.addSlide();
  s1.background = { color: "FFFFFF" };
  s1.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.28, fill: { color: KB_YELLOW }, line: { type: "none" } });
  s1.addShape("rect", { x: 0.6, y: 2.5, w: 0.9, h: 0.16, fill: { color: KB_YELLOW }, line: { type: "none" } });
  s1.addText(`${a.name}${a.code ? ` (${a.code})` : ""}`, { x: 0.6, y: 2.8, w: 12, h: 1.2, fontFace: FONT, fontSize: 40, bold: true, color: INK });
  s1.addText("단기 모멘텀 리서치 (AI 생성·학습용)", { x: 0.6, y: 4.2, w: 12, h: 0.5, fontFace: FONT, fontSize: 18, color: GRAY });
  s1.addText(`작성/기준일  ${a.asOf}`, { x: 0.6, y: 4.8, w: 12, h: 0.4, fontFace: FONT, fontSize: 13, color: GRAY });
  s1.addText("무료 공개 데이터·AI 생성 기반 학습용 분석 (투자 권유 아님)", { x: 0.6, y: 7.0, w: 12.1, h: 0.4, fontFace: FONT, fontSize: 10, color: GRAY });

  // 2) 기업 개요
  const s2 = pptx.addSlide(); s2.background = { color: "FFFFFF" }; title(s2, "기업 개요");
  s2.addText(a.overview || "확인 불가", { x: 0.6, y: 1.5, w: 12.1, h: 4.5, fontFace: FONT, fontSize: 15, color: INK, valign: "top" });
  if (a.sentiment) s2.addText(`시장 심리: ${a.sentiment}`, { x: 0.6, y: 5.6, w: 12.1, h: 0.6, fontFace: FONT, fontSize: 13, color: INK, italic: true });
  footer(s2, "AI 생성 개요 · 학습용 분석");

  // 3) 재무 하이라이트
  const s3 = pptx.addSlide(); s3.background = { color: "FFFFFF" }; title(s3, "재무 하이라이트");
  const rows: pptxgen.TableRow[] = [
    [
      { text: "항목", options: { fill: { color: KB_YELLOW }, bold: true, color: INK, fontFace: FONT } },
      { text: "값", options: { fill: { color: KB_YELLOW }, bold: true, color: INK, fontFace: FONT } },
      { text: "비고", options: { fill: { color: KB_YELLOW }, bold: true, color: INK, fontFace: FONT } },
    ],
    ...a.financials.slice(0, 8).map((f, i) => [
      { text: f.label, options: { fill: { color: i % 2 ? "FFFFFF" : LIGHT }, color: INK, fontFace: FONT } },
      { text: f.value, options: { fill: { color: i % 2 ? "FFFFFF" : LIGHT }, color: INK, fontFace: FONT } },
      { text: f.note || "AI 추정(미검증)", options: { fill: { color: i % 2 ? "FFFFFF" : LIGHT }, color: GRAY, fontFace: FONT, fontSize: 10 } },
    ]),
  ];
  s3.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, fontSize: 12, border: { type: "solid", color: "EEEEEE", pt: 1 }, valign: "middle" });
  if (a.financialComment) s3.addText(a.financialComment, { x: 0.6, y: 5.3, w: 12.1, h: 1.0, fontFace: FONT, fontSize: 12, color: INK });
  footer(s3, "단기 촉매 중심 · 수치는 AI 추정(미검증) — DART 교차검증 필요");

  // 4) 주가 차트 (예시 추세)
  const s4 = pptx.addSlide(); s4.background = { color: "FFFFFF" }; title(s4, "주가 / 추세 (AI 생성 예시)");
  if (a.chart?.points?.length) {
    s4.addChart("line", [{
      name: "상대 추세(지수)",
      labels: a.chart.points.map((p) => p.label),
      values: a.chart.points.map((p) => p.value),
    }], { x: 0.6, y: 1.5, w: 7.2, h: 3.4, showLegend: false, lineDataSymbol: "none", chartColors: [KB_YELLOW], catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT });
  }
  const lv = (t?: string) => t || "확인 불가";
  s4.addText(
    [
      { text: "저항: ", options: { bold: true, fontFace: FONT } }, { text: lv(a.chart?.resistance) + "\n", options: { fontFace: FONT } },
      { text: "지지: ", options: { bold: true, fontFace: FONT } }, { text: lv(a.chart?.support) + "\n\n", options: { fontFace: FONT } },
      { text: lv(a.chart?.trendComment), options: { fontFace: FONT, color: GRAY } },
    ],
    { x: 8.0, y: 1.5, w: 4.7, h: 3.4, fontSize: 12, color: INK, valign: "top" }
  );
  s4.addText("※ 차트는 실제 시세가 아닌 AI 생성 예시 추세입니다.", { x: 0.6, y: 5.1, w: 12.1, h: 0.4, fontFace: FONT, fontSize: 11, color: GRAY });
  footer(s4, "실제 시세·출처 아님 · 학습용 분석");

  // 5) 리스크 요약
  const s5 = pptx.addSlide(); s5.background = { color: "FFFFFF" }; title(s5, "리스크 요약");
  const rl = a.risks.slice(0, 6).map((r) => ({ text: `[${r.severity}] ${r.title} — ${r.detail}`, options: { bullet: true, fontFace: FONT, fontSize: 13, color: INK, paraSpaceAfter: 8 } }));
  s5.addText(rl.length ? rl : [{ text: "확인 불가", options: { fontFace: FONT } }], { x: 0.6, y: 1.5, w: 12.1, h: 4.8, valign: "top" });
  footer(s5, "추세 이탈 신호·손절 기준 우선 · 학습용 분석");

  // 6) 한 줄 종합
  const s6 = pptx.addSlide(); s6.background = { color: "FFFFFF" }; title(s6, "한 줄 종합");
  s6.addShape("rect", { x: 0.6, y: 1.5, w: 12.1, h: 1.0, fill: { color: LIGHT }, line: { type: "none" } });
  s6.addShape("rect", { x: 0.6, y: 1.5, w: 0.13, h: 1.0, fill: { color: KB_YELLOW }, line: { type: "none" } });
  s6.addText(a.summary?.headline || "확인 불가", { x: 0.9, y: 1.5, w: 11.6, h: 1.0, fontFace: FONT, fontSize: 15, bold: true, color: INK, valign: "middle" });
  s6.addText(
    [
      { text: `진입 참고: ${a.summary?.entry || "-"}\n`, options: { fontFace: FONT } },
      { text: `목표 참고: ${a.summary?.target || "-"}\n`, options: { fontFace: FONT } },
      { text: `손절 참고: ${a.summary?.stop || "-"}\n`, options: { fontFace: FONT } },
      { text: `손익비(R:R): ${a.summary?.rr || "-"}  ·  예상 보유: ${a.summary?.horizon || "-"}`, options: { fontFace: FONT } },
    ],
    { x: 0.6, y: 2.9, w: 12.1, h: 2.6, fontSize: 13, color: INK, valign: "top", lineSpacingMultiple: 1.3 }
  );
  s6.addText("매수·매도 단정 아님(조건부 시나리오) · 최종 판단은 사람의 몫 · 학습용 분석", { x: 0.6, y: 7.0, w: 12.1, h: 0.4, fontFace: FONT, fontSize: 10, color: INK });

  const out = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
  return out;
}
