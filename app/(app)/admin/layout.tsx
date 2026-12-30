import { Suspense } from "react";
import { AdminNav, AdminTabs } from "@/components/admin/admin-nav";

/** Only the frame: each admin page checks for itself that an admin is asking. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense fallback={<AdminTabs pathname={null} />}>
        <AdminNav />
      </Suspense>
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-8 pt-10 pb-16 max-[900px]:px-4 max-[900px]:pt-7">{children}</main>
    </>
  );
}
