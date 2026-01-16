import OpenAI from "openai";

const DEFAULT_MODEL = "gpt-4o-mini";
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY_MS = 1000;

export type ChatCompletionResult =
  | { success: true; content: string }
  | { success: false; error: string };

let openaiInstance: OpenAI | null = null;

/**
 * OpenAI クライアントインスタンスを取得する
 */
function getClient(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    openaiInstance = new OpenAI({ apiKey });
  }
  return openaiInstance;
}

/**
 * 使用するモデル名を取得する
 */
export function getModelName(): string {
  return process.env.OPENAI_MODEL ?? DEFAULT_MODEL;
}

/**
 * 指定時間待機する
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Chat Completions API を呼び出す
 */
export async function chatCompletion(
  systemPrompt: string,
  userPrompt: string,
): Promise<ChatCompletionResult> {
  // API キーの事前チェック
  if (!process.env.OPENAI_API_KEY) {
    return { success: false, error: "OPENAI_API_KEY is not configured" };
  }

  const client = getClient();
  const model = getModelName();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return { success: false, error: "Empty response from OpenAI API" };
      }

      return { success: true, content };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // レート制限エラーの場合はリトライ
      if (
        error instanceof OpenAI.RateLimitError ||
        (error instanceof OpenAI.APIError && error.status === 429)
      ) {
        const delay = INITIAL_RETRY_DELAY_MS * 2 ** attempt;
        await sleep(delay);
        continue;
      }

      // 他のエラーはそのまま返す
      break;
    }
  }

  return {
    success: false,
    error: lastError?.message ?? "Unknown error occurred",
  };
}

/**
 * テスト用: OpenAI クライアントインスタンスをリセットする
 */
export function resetClient(): void {
  openaiInstance = null;
}
