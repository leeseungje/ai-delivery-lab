import { NextResponse } from "next/server";
import { createRunSchema, runResponseSchema } from "@/lib/contracts";
import { runHarness } from "@/lib/harness";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createRunSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "입력값을 확인해 주세요.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const result = runResponseSchema.parse(await runHarness(parsed.data));
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "실행 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
