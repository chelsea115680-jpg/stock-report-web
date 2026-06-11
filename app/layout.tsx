import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "단기 모멘텀 리서치 (학습용)",
  description: "국내주식 단기 모멘텀 리서치 웹앱 — AI 생성 학습용. 투자 권유 아님.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
