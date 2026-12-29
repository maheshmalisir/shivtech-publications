import { NextResponse, type NextRequest } from "next/server";

/** While SITE_PASSWORD is set, the whole site asks for it and search engines are kept out. Remove it to open the store. */
export function proxy(req: NextRequest) {
  const want = process.env.SITE_PASSWORD;
  if (!want) return NextResponse.next();
  const [kind, code = ""] = (req.headers.get("authorization") ?? "").split(" ");
  const given = kind === "Basic" ? Buffer.from(code, "base64").toString("utf8").replace(/^[^:]*:/, "") : null; // any user name will do
  if (given === want) { const res = NextResponse.next(); res.headers.set("X-Robots-Tag", "noindex, nofollow"); return res; }
  return new NextResponse("This test site is private. Please enter the password.", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Shivtech test site", charset="UTF-8"', "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } });
}
// Razorpay's own calls carry a signature instead of the password. Pictures are open because the server fetches them itself to resize them.
export const config = { matcher: "/((?!_next/static|mascot/|brand/|media/|api/razorpay/webhook).*)" };
