"use client";

import { useState } from "react";
import Chart from "@/components/Chart";
import type { Analysis } from "@/lib/types";

export default function Home() {
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(false);
  const [dl, setDl] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<Analysis | null>(null);

  async function analyze() {
    const q = stock.trim();
    if (!q || loading) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: q }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "분석에 실패했습니다.");
      setData(json as Analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function downloadPptx() {
    if (!data || dl) return;
    setDl(true);
    try {
      const res = await fetch("/api/pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "PPTX 생성에 실패했습니다.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.name}.pptx`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "다운로드 오류");
    } finally {
      setDl(false);
    }
  }

  return (
    <main className="wrap">
      <div className="brand"><span className="bar" /><h1>단기 모멘텀 리서치</h1></div>
      <p className="sub">국내주식 · 개인투자자 단기 모멘텀 관점 · AI 생성 학습용</p>

      <div className="searchbar">
        <input
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && analyze()}
          placeholder="종목명을 입력하세요 (예: 삼성전자)"
          aria-label="종목명"
        />
        <button onClick={analyze} disabled={loading}>
          {loading ? <span className="spin" /> : "분석"}
        </button>
      </div>

      <div className="notice">
        ⚠️ 무료 공개 데이터·AI 생성 기반 <b>학습용 분석이며 투자 권유가 아닙니다.</b> 모든 수치·차트는
        <b> AI 추정(미검증)</b>으로 DART·KRX 원문 교차검증이 필요하며, 차트는 실제 시세가 아닌 예시 추세입니다.
      </div>

      {error && <div className="error">{error}</div>}

      {data && (
        <>
          <p className="meta">{data.name}{data.code ? ` (${data.code})` : ""} · 기준일 {data.asOf}</p>

          <section className="card">
            <h2>기업 개요</h2>
            <p style={{ margin: 0 }}>{data.overview}</p>
            {data.sentiment && <p style={{ marginBottom: 0, color: "#555" }}><b>시장 심리:</b> {data.sentiment}</p>}
          </section>

          <section className="card">
            <h2>재무 하이라이트</h2>
            <table className="fin">
              <thead><tr><th>항목</th><th>값</th><th>비고</th></tr></thead>
              <tbody>
                {data.financials.length ? data.financials.map((f, i) => (
                  <tr key={i}><td>{f.label}</td><td>{f.value}</td><td className="note">{f.note || "AI 추정(미검증)"}</td></tr>
                )) : <tr><td colSpan={3}>확인 불가</td></tr>}
              </tbody>
            </table>
            {data.financialComment && <p style={{ marginBottom: 0, marginTop: 12, fontSize: 13.5 }}>{data.financialComment}</p>}
          </section>

          <section className="card">
            <h2>주가 차트 <span style={{ fontWeight: 400, fontSize: 12, color: "#999" }}>(AI 생성 예시 추세 · 실제 시세 아님)</span></h2>
            <Chart points={data.chart.points} />
            <div className="levels">
              <span><b>저항:</b> {data.chart.resistance}</span>
              <span><b>지지:</b> {data.chart.support}</span>
            </div>
            {data.chart.trendComment && <p style={{ marginBottom: 0, fontSize: 13.5 }}>{data.chart.trendComment}</p>}
          </section>

          <section className="card">
            <h2>리스크 요약</h2>
            {data.risks.length ? data.risks.map((r, i) => (
              <p key={i} className="risk"><span className={`sev sev-${r.severity}`}>{r.severity}</span><b>{r.title}</b> — {r.detail}</p>
            )) : <p>확인 불가</p>}
          </section>

          <section className="card">
            <h2>한 줄 종합</h2>
            <div className="summary-head">{data.summary.headline}</div>
            <div className="summary-grid">
              <div><b>진입 참고</b>{data.summary.entry}</div>
              <div><b>목표 참고</b>{data.summary.target}</div>
              <div><b>손절 참고</b>{data.summary.stop}</div>
              <div><b>손익비(R:R)</b>{data.summary.rr}</div>
              <div><b>예상 보유</b>{data.summary.horizon}</div>
            </div>
            <p style={{ fontSize: 12, color: "#999", marginBottom: 0, marginTop: 12 }}>
              매수·매도 단정 아님(조건부 시나리오) · 최종 판단은 사람의 몫
            </p>
          </section>

          <button className="download" onClick={downloadPptx} disabled={dl}>
            {dl ? <span className="spin" /> : "PPTX 다운로드"}
          </button>

          <p className="foot">{data.disclaimer}{data.sources?.length ? ` · 참고: ${data.sources.join(", ")}` : ""}</p>
        </>
      )}

      {!data && !loading && (
        <p className="foot">종목명을 입력하고 <b>분석</b>을 누르면 기업 개요·재무·차트·리스크·종합이 표시되고, 맨 아래에서 PPTX로 내려받을 수 있습니다.</p>
      )}
    </main>
  );
}
