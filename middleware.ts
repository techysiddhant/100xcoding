import { NextRequest, NextResponse } from "next/server";
import { env } from "./env";
import { betterFetch } from "@better-fetch/fetch";
import { Session } from "./lib/auth";
const authRoutes = ["/sign-in", "/sign-up"];
const passwordRoutes = ["/reset-password", "/forgot-password"];
const protectedRoutes = ["/compiler"];
export default async function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // Get hostname of request (e.g. demo.vercel.pub, demo.localhost:3000)
  let hostname = req.headers
    .get("host")!
    .replace(".localhost:3000", `.${env.NEXT_PUBLIC_ROOT_DOMAIN}`);
  const { data: session } = await betterFetch<Session>(
    "/api/auth/get-session",
    {
      baseURL: `${req.nextUrl.origin}`,
      headers: {
        //get the cookie from the request
        cookie: req.headers.get("cookie") || "",
      },
    }
  );
  // console.log(session);
  // console.log("URL", url);
  // console.log("hostname", hostname);

  const searchParams = req.nextUrl.searchParams.toString();
  // Get the pathname of the request (e.g. /, /about, /blog/first-post)
  const path = `${url.pathname}${
    searchParams.length > 0 ? `?${searchParams}` : ""
  }`;
  // console.log("path", path);
  // console.log("search parans", searchParams);
  const isAuthRoute = authRoutes.includes(path);
  const isPasswordRoute = passwordRoutes.includes(path);
  const isProtectedRoute = protectedRoutes.includes(path);
  // console.log(path);
  if (
    hostname === "localhost:3000" ||
    hostname === env.NEXT_PUBLIC_ROOT_DOMAIN
  ) {
    // console.log("YESSSS");

    return NextResponse.rewrite(
      new URL(`/home${path === "/" ? "" : path}`, req.url)
    );
  }
  if (hostname == `app.${env.NEXT_PUBLIC_ROOT_DOMAIN}`) {
    if (path === "/") {
      return NextResponse.rewrite(
        new URL(`/home${path === "/" ? "" : path}`, req.url)
      );
    }
    // if (!session && isAuthRoute) {
    //   return NextResponse.redirect(new URL("/sign-in", req.url));
    // }
    if (session && (isAuthRoute || isPasswordRoute)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    // console.log("YESSSS1.0000");
    // console.log("isProtected", isProtectedRoute);
    if (!session && isProtectedRoute) {
      return NextResponse.redirect(
        new URL(`/sign-in?callbackUrl=${path}&msg=Sign-in first`, req.url)
      );
    }
    return NextResponse.rewrite(
      new URL(`/app${path === "/" ? "" : path}`, req.url)
    );
  }

  return NextResponse.rewrite(new URL(`/${hostname}${path}`, req.url));
}
export const config = {
  matcher: [
    /*
     * Match all request paths except those starting with:
     * - API routes (e.g., /api)
     * - Static files (e.g., _next/static, _next/image)
     * - Metadata files (e.g., favicon.ico, sitemap.xml, robots.txt)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.svg|.*\\.jpg|.*\\.png).*)",
  ],
};
