import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Sign out from the public header. A plain form post, so the whole page reloads signed out. */
export async function POST(request: NextRequest) {
  await (await createClient()).auth.signOut();
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), 303);
}
