import { z } from "zod";
import { getCharacterImageCredentials } from "@/lib/character-image";

export const maxDuration = 30;

const input = z.object({ prompt: z.string().trim().min(1).max(600) }).strict();
const output = z.object({
  success: z.literal(true),
  result: z.object({ image: z.string().min(1).max(4_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/) }),
});

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  if (origin && origin !== url.origin && origin !== `${url.protocol}//${request.headers.get("host")}`) {
    return Response.json({ error: "이 페이지에서 다시 요청해 주세요." }, { status: 403 });
  }
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "프롬프트를 1~600자로 입력해 주세요." }, { status: 400 });

  const credentials = getCharacterImageCredentials();
  if (!credentials) return Response.json({ error: "AI 이미지 생성 연결이 아직 설정되지 않았습니다." }, { status: 503 });

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${credentials.token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: `Create a single character illustration: ${parsed.data.prompt}`, steps: 4 }),
        signal: AbortSignal.timeout(24_000),
      },
    );
    if (response.status === 429 || response.status === 402) {
      return Response.json({ error: "이미지 생성 한도에 도달했습니다. 나중에 다시 시도해 주세요." }, { status: 429 });
    }
    if (!response.ok) throw new Error("Image provider request failed");
    const { result } = output.parse(await response.json());
    const bytes = Buffer.from(result.image, "base64");
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new Error("Invalid JPEG");
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "이미지 생성에 실패했습니다. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}
