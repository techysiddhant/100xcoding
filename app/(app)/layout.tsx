import { Suspense } from "react";
import Link from "next/link";
import { AppNav, Links } from "@/components/app/app-nav";
import { UserMenu } from "@/components/app/user-menu";
import { Logo } from "@/components/brand/logo";
import { focusRing, mainButton } from "@/components/editor/ui";
import { getCurrentUser } from "@/lib/session";

/** The signed-in area: a slim top bar over every /dashboard and /learn page. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-app-ground text-app-text">
      <header className="border-b border-app-line">
        <div className="mx-auto flex w-full max-w-[1240px] items-center gap-x-8 px-8 py-3.5 max-[900px]:gap-x-3 max-[900px]:px-4">
          <Link href="/dashboard" aria-label="100xcoding dashboard" className={`flex min-h-11 items-center rounded-lg ${focusRing}`}>
            <Logo markClassName="size-7" className="text-[13px] max-[480px]:[&>span]:hidden" />
          </Link>
          <Suspense fallback={<Links pathname={null} />}>
            <AppNav />
          </Suspense>
          <div className="ml-auto">
            <Suspense fallback={<span className="block size-11 rounded-full bg-app-raised" />}>
              <Account />
            </Suspense>
          </div>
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
      <div className="flex items-center gap-1">
        <Link href="/sign-in" className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-app-soft hover:text-white ${focusRing}`}>
          Sign in
        </Link>
        <Link href="/sign-up" className={`${mainButton} max-[480px]:hidden`}>
          Sign up
        </Link>
      </div>
    );
  }
  return <UserMenu name={user.name} email={user.email} isAdmin={user.isAdmin} />;
}
