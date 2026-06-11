import OpenAI from "openai";

// BizRouter 는 OpenAI 호환 API. OpenAI SDK 를 그대로 쓰되 base URL 만 교체한다.
// 키는 서버 환경변수에서만 읽는다 (브라우저 노출 금지).
export const BIZROUTER_MODEL = "openai/gpt-5.4-mini"; // "openai/" 포함 전체가 모델명

export function getClient(): OpenAI {
  const apiKey = process.env.BIZROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("BIZROUTER_API_KEY 가 설정되지 않았습니다. .env.local 을 확인하세요.");
  }
  return new OpenAI({
    apiKey,
    baseURL: "https://api.bizrouter.ai/v1",
  });
}
