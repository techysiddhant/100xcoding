import { NextRequest, NextResponse } from "next/server";
import { env } from "./env";
export const config = {
  matcher: [
    /*
     * Match all request paths except those starting with:
     * - API routes (e.g., /api)
     * - Static files (e.g., _next/static, _next/image)
     * - Metadata files (e.g., favicon.ico, sitemap.xml, robots.txt)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

export default function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // Get hostname of request (e.g. demo.vercel.pub, demo.localhost:3000)
  let hostname = req.headers
    .get("host")!
    .replace(".localhost:3000", `.${env.NEXT_PUBLIC_ROOT_DOMAIN}`);

  // console.log("URL", url);
  // console.log("hostname", hostname);

  const searchParams = req.nextUrl.searchParams.toString();
  // Get the pathname of the request (e.g. /, /about, /blog/first-post)
  const path = `${url.pathname}${
    searchParams.length > 0 ? `?${searchParams}` : ""
  }`;
  // console.log("path", path);
  // console.log("search parans", searchParams);

  if (hostname == `app.${env.NEXT_PUBLIC_ROOT_DOMAIN}`) {
    // if (!session && path !== "/login") {
    //   return NextResponse.redirect(new URL("/login", req.url));
    // } else if (session && path == "/login") {
    //   return NextResponse.redirect(new URL("/", req.url));
    // }
    console.log("YESSSS1.0000");
    if (path === "/") {
      return NextResponse.rewrite(
        new URL(`/home${path === "/" ? "" : path}`, req.url)
      );
    }
    return NextResponse.rewrite(
      new URL(`/app${path === "/" ? "" : path}`, req.url)
    );
  }
  if (
    hostname === "localhost:3000" ||
    hostname === env.NEXT_PUBLIC_ROOT_DOMAIN
  ) {
    // console.log("YESSSS");
    return NextResponse.rewrite(
      new URL(`/home${path === "/" ? "" : path}`, req.url)
    );
  }
  return NextResponse.rewrite(new URL(`/${hostname}${path}`, req.url));
}
