import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StandalonePreview } from "@/components/editor/standalone-preview";
import { getChapter, getChapterParams, getLab } from "@/lib/content";
import { getLabProgress } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { getAttempts } from "@/lib/submissions";

export async function generateStaticParams() {
  return getChapterParams();
}

export async function generateMetadata({ params }: PageProps<"/learn/[lab]/[chapter]/preview">): Promise<Metadata> {
  const { lab, chapter } = await params;
  const data = await getChapter(lab, chapter);
  return { title: data ? `${data.meta.ticket} preview` : "Not found", robots: { index: false } };
}

/** The learner's own app in a tab of its own (the coding page's "Open in a new tab"). */
export default function PreviewPage({ params }: PageProps<"/learn/[lab]/[chapter]/preview">) {
  return (
    <main className="min-h-dvh bg-app-code">
      <Suspense fallback={null}>
        <Preview params={params} />
      </Suspense>
    </main>
  );
}

async function Preview({ params }: { params: PageProps<"/learn/[lab]/[chapter]/preview">["params"] }) {
  const { lab: labSlug, chapter: chapterSlug } = await params;
  const [data, labData] = await Promise.all([getChapter(labSlug, chapterSlug), getLab(labSlug)]);
  if (!data || !labData) notFound();
  const user = await requireUser(`/learn/${labSlug}/${chapterSlug}`);
  const progress = user.hasAccess ? await getLabProgress(user.id, labSlug) : null;
  const status = progress?.chapters.get(chapterSlug)?.status;
  // Same rule as the editor: the chapter page explains why it's closed.
  if (!status || status === "locked") redirect(`/learn/${labSlug}/${chapterSlug}`);
  const attempts = await getAttempts(user.id, labSlug, chapterSlug);
  return <StandalonePreview userId={user.id} meta={data.meta} runtime={labData.lab.runtime} files={data.files} attempts={attempts} />;
}
