# stock-report-web

국내주식 **단기 모멘텀 리서치**를 종목명만 입력하면 만들어 주고, 결과를 **PPTX로 내려받을 수 있는** Next.js 웹앱입니다. AI 호출은 **BizRouter API**(OpenAI 호환)를 사용합니다. (개인투자자 관점 · **학습용**)

> ⚠️ 무료 공개 데이터·AI 생성 기반 **학습용 분석이며 투자 권유가 아닙니다.** 모든 수치·차트는 **AI 추정(미검증)** 으로, DART·KRX 원문 교차검증이 필요합니다. 차트는 실제 시세가 아닌 예시 추세입니다.

## 화면
- 종목명 입력칸 + **분석** 버튼
- 결과: **기업 개요 / 재무 하이라이트 / 주가 차트 / 리스크 요약 / 한 줄 종합**
- 맨 아래 **PPTX 다운로드** 버튼

## 기술
- Next.js 14 (App Router, TypeScript), Vercel 그대로 배포 가능
- AI: `openai` SDK + `baseURL = https://api.bizrouter.ai/v1`, 모델 `openai/gpt-5.4-mini`
- PPTX: `pptxgenjs` (서버 라우트에서 생성)
- 분석 로직은 `lib/prompt.ts` 의 시스템 프롬프트(단기 모멘텀 + 가드레일)에 인코딩

## 로컬 실행
```bash
npm install
cp .env.example .env.local   # BIZROUTER_API_KEY 입력
npm run dev                   # http://localhost:3000
```

## 환경변수 (서버 전용)
| 키 | 설명 |
|---|---|
| `BIZROUTER_API_KEY` | BizRouter API 키. **서버에서만** 읽으며 브라우저에 노출되지 않습니다. `.env.local` 에 두고 절대 커밋하지 마세요(`.gitignore` 처리됨). |

## Vercel 배포
1. 이 저장소를 Vercel에 Import
2. **Settings → Environment Variables** 에 `BIZROUTER_API_KEY` 추가 (Production/Preview)
3. Deploy

> 키는 코드·저장소 어디에도 들어있지 않습니다. 로컬은 `.env.local`, 배포는 Vercel 환경변수로 주입합니다.

## 구조
```
app/
  page.tsx              # 입력 + 결과 + PPTX 다운로드 (클라이언트)
  api/analyze/route.ts  # BizRouter 호출 → 구조화 분석 JSON (서버)
  api/pptx/route.ts     # 분석 JSON → PPTX 다운로드 (서버)
lib/
  bizrouter.ts          # OpenAI SDK(BizRouter base URL) 클라이언트
  prompt.ts             # 분석 리포트 방식 + 가드레일 프롬프트
  pptx.ts               # PPTX 생성
  types.ts              # 분석 결과 타입
components/Chart.tsx     # 경량 SVG 차트
```
