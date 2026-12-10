import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { UserMenu } from "@/components/app/user-menu";
import { getCurrentUser } from "@/lib/session";

/** The signed-in area: a slim top bar over every /dashboard and /learn page. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" aria-label="Dashboard">
              <Logo markClassName="size-7" className="text-sm" />
            </Link>
            <nav aria-label="App" className="flex items-center gap-5 text-sm text-white/60">
              <Link href="/dashboard" className="hover:text-white">
                Dashboard
              </Link>
              <Link href="/learn" className="hover:text-white">
                Labs
              </Link>
            </nav>
          </div>
          <Suspense fallback={<span className="size-9 rounded-full bg-white/5" />}>
            <Account />
          </Suspense>
        </div>
      </header>
      {children}
    </div>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/sign-in" className="rounded-lg px-3 py-1.5 text-sm font-medium text-white/80 hover:text-white">
          Sign in
        </Link>
        <Link href="/sign-up" className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand/90">
          Sign up
        </Link>
      </div>
    );
  }
  return <UserMenu name={user.name} email={user.email} isAdmin={user.isAdmin} />;
}
