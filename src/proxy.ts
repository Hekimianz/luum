import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isStudioPath, studioPathHeader } from "@/features/auth/studio-path";
import type { Database } from "@/types/database";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const privacy = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  };
  if (!isStudioPath(path)) return new NextResponse(null, { status: 404, headers: privacy });
  request.headers.set(studioPathHeader, path);
  const config = getSupabaseConfig();
  if (!config) return NextResponse.next({ request, headers: privacy });

  let response = NextResponse.next({ request });
  const client = createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) request.cookies.set(name, value);
        const previous = response;
        response = NextResponse.next({ request });
        previous.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
        for (const { name, value, options } of changes) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  await client.auth.getClaims();
  for (const [name, value] of Object.entries(privacy)) response.headers.set(name, value);
  return response;
}

export const config = { matcher: ["/estudio/:path*"] };
