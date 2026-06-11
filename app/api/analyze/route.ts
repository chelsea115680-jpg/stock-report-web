import { NextRequest, NextResponse } from "next/server";
import { getClient, BIZROUTER_MODEL } from "@/lib/bizrouter";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompt";
import type { Analysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let stock = "";
  try {
    const body = await req.json();
    stock = (body?.stock ?? "").toString().trim();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (!stock) {
    return NextResponse.json({ error: "종목명을 입력하세요." }, { status: 400 });
  }

  try {
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: BIZROUTER_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(stock) },
      ],
      temperature: 0.4,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices?.[0]?.message?.content ?? "";
    const analysis = parseAnalysis(raw, stock);
    return NextResponse.json(analysis);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "분석 생성 중 오류가 발생했습니다.";
    // 키 노출 방지: 메시지를 그대로 노출하되 키 문자열은 제거
    return NextResponse.json({ error: msg.replace(/sk-[A-Za-z0-9._-]+/g, "[REDACTED]") }, { status: 500 });
  }
}

function parseAnalysis(raw: string, stock: string): Analysis {
  let obj: Record<string, unknown> = {};
  try {
    // 모델이 코드펜스를 붙이는 경우 방어적으로 추출
    const m = raw.match(/\{[\s\S]*\}/);
    obj = JSON.parse(m ? m[0] : raw);
  } catch {
    obj = {};
  }
  const a = obj as Partial<Analysis>;
  return {
    name: a.name || stock,
    code: a.code || "",
    asOf: a.asOf || new Date().toISOString().slice(0, 10),
    overview: a.overview || "확인 불가",
    financials: Array.isArray(a.financials) ? a.financials : [],
    financialComment: a.financialComment || "",
    chart: {
      points: Array.isArray(a.chart?.points) ? a.chart!.points : [],
      support: a.chart?.support || "확인 불가",
      resistance: a.chart?.resistance || "확인 불가",
      trendComment: a.chart?.trendComment || "",
    },
    risks: Array.isArray(a.risks) ? a.risks : [],
    summary: {
      headline: a.summary?.headline || "확인 불가",
      entry: a.summary?.entry || "-",
      target: a.summary?.target || "-",
      stop: a.summary?.stop || "-",
      rr: a.summary?.rr || "-",
      horizon: a.summary?.horizon || "수일~수주",
    },
    sentiment: a.sentiment || "",
    disclaimer:
      a.disclaimer ||
      "무료 공개 데이터·AI 생성 기반 학습용 분석이며 투자 권유가 아닙니다. 모든 수치는 AI 추정(미검증)으로 DART·KRX 원문 교차검증이 필요합니다.",
    sources: Array.isArray(a.sources) ? a.sources : [],
  };
}
