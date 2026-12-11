import { NextResponse } from "next/server";
import { openApiSpec } from "@/lib/openapi-spec";

export function GET() {
  return NextResponse.json(openApiSpec, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" },
  });
}
