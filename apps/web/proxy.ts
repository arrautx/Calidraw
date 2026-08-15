import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/Canvas") {
    const canvasUrl = request.nextUrl.clone();
    canvasUrl.pathname = "/canvas";
    return NextResponse.rewrite(canvasUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/Canvas"],
};
