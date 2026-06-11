import { NextRequest, NextResponse } from "next/server";
import { buildPptx } from "@/lib/pptx";
import type { Analysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let analysis: Analysis;
  try {
    analysis = (await req.json()) as Analysis;
    if (!analysis?.name) throw new Error("no name");
  } catch {
    return NextResponse.json({ error: "분석 데이터가 없습니다." }, { status: 400 });
  }

  try {
    const buf = await buildPptx(analysis);
    const body = new Uint8Array(buf); // Buffer -> Uint8Array<ArrayBuffer> (BodyInit 호환)
    const safeName = analysis.name.replace(/[^\w가-힣]+/g, "_");
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(safeName)}.pptx"`,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "PPTX 생성 오류";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
