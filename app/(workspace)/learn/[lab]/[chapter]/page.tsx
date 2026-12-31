import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, HourglassIcon, LockIcon } from "lucide-react";
import { ChapterFrame } from "@/components/editor/chapter-frame";
import type { HeaderInfo } from "@/components/editor/chapter-header";
import { ChapterWorkspace, type TicketParts } from "@/components/editor/chapter-workspace";
import { TicketBody } from "@/components/editor/task-list";
import { mainButton } from "@/components/editor/ui";
import { getChapter, getChapterParams, getChapterWhy, getLab, type ChapterFiles, type ChapterSummary } from "@/lib/content";
import { Mdx } from "@/lib/content/mdx";
import type { Lab } from "@/lib/content/schema";
import { getLabProgress, type LabProgress } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { getAttempts } from "@/lib/submissions";
import { splitTicket } from "@/lib/workspace/ticket";

export async function generateStaticParams() {
  return getChapterParams();
}

export async function generateMetadata({ params }: PageProps<"/learn/[lab]/[chapter]">): Promise<Metadata> {
  const { lab, chapter } = await params;
  const data = await getChapter(lab, chapter);
  return { title: data ? `Chapter ${data.meta.order}: ${data.meta.title}` : "Not found", robots: { index: false } };
}

export default function ChapterPage({ params }: PageProps<"/learn/[lab]/[chapter]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-app-ground" aria-hidden />}>
      <ChapterContent params={params} />
    </Suspense>
  );
}

/** The ticket is the same for everyone, so it shows at once; the editor follows once we know who's here. */
async function ChapterContent({ params }: { params: PageProps<"/learn/[lab]/[chapter]">["params"] }) {
  const { lab: labSlug, chapter: chapterSlug } = await params;
  const [data, labData] = await Promise.all([getChapter(labSlug, chapterSlug), getLab(labSlug)]);
  if (!data || !labData) notFound();
  const { lab, chapters } = labData;

  const { reporter, report, steps } = splitTicket(data.ticket);
  const ticket: TicketParts = {
    reporter,
    report: <Mdx source={report} variant="report" />,
    steps: steps ? <Mdx source={steps} variant="aside" /> : null,
  };
  return (
    <Suspense fallback={<ChapterFrame header={headerInfo(lab, chapters, data.meta, null)} ticket={<TicketBody {...ticket} tasks={data.meta.tasks} />} />}>
      <Workspace key={`${labSlug}/${chapterSlug}`} data={data} lab={lab} chapters={chapters} ticket={ticket} />
    </Suspense>
  );
}

function headerInfo(lab: Lab, chapters: ChapterSummary[], meta: ChapterSummary, progress: LabProgress | null): HeaderInfo {
  return {
    labTitle: lab.title,
    labHref: `/learn/${lab.slug}`,
    ticket: meta.ticket,
    title: meta.title,
    current: meta.slug,
    chapters: chapters.map((c) => ({
      slug: c.slug,
      order: c.order,
      title: c.title,
      href: `/learn/${lab.slug}/${c.slug}`,
      status: progress?.chapters.get(c.slug)?.status,
    })),
  };
}

async function Workspace({ data, lab, chapters, ticket }: { data: ChapterFiles; lab: Lab; chapters: ChapterSummary[]; ticket: TicketParts }) {
  const { meta } = data;
  const user = await requireUser(`/learn/${meta.labSlug}/${meta.slug}`);
  const progress = await getLabProgress(user.id, meta.labSlug);
  const mine = progress?.chapters.get(meta.slug);
  if (!progress || !mine) notFound();
  const header = headerInfo(lab, chapters, meta, progress);
  const body = <TicketBody {...ticket} tasks={meta.tasks} />;

  // Waiting for approval: they may read the ticket, but not open the editor.
  if (!user.hasAccess) {
    return (
      <ChapterFrame header={header} ticket={body}>
        <Closed icon={<HourglassIcon className="size-7" />} title="Your account is waiting for approval">
          Read the bug report first. The editor and tests open once your account is approved; we&rsquo;ll email you when it is.
        </Closed>
      </ChapterFrame>
    );
  }

  if (mine.status === "locked") {
    const blocker = chapters.find((c) => progress.chapters.get(c.slug)?.status === "open");
    return (
      <ChapterFrame header={header} ticket={body}>
        <Closed icon={<LockIcon className="size-7" />} title="This chapter is locked">
          Chapters open in order. Read the bug report, then finish{blocker ? ` chapter ${blocker.order}` : " the earlier chapters"} to unlock it.
          {blocker ? (
            <span className="mt-6 flex justify-center">
              <Link href={`/learn/${blocker.labSlug}/${blocker.slug}`} className={mainButton}>
                Go to chapter {blocker.order} <ArrowRightIcon className="size-4" />
              </Link>
            </span>
          ) : null}
        </Closed>
      </ChapterFrame>
    );
  }

  // "Why it broke" is only sent once the chapter is complete, so it can't give the fix away.
  const [attempts, why] = await Promise.all([
    getAttempts(user.id, meta.labSlug, meta.slug),
    mine.status === "complete" ? getChapterWhy(meta.labSlug, meta.slug) : null,
  ]);
  const next = chapters[chapters.findIndex((c) => c.slug === meta.slug) + 1];
  return (
    <ChapterWorkspace
      userId={user.id}
      header={header}
      meta={meta}
      runtime={lab.runtime}
      files={data.files}
      tests={data.tests}
      ticket={ticket}
      why={why ? <Mdx source={why} /> : null}
      attempts={attempts}
      progress={mine}
      next={next ? { href: `/learn/${next.labSlug}/${next.slug}`, label: `Next: chapter ${next.order}` } : null}
      labHref={`/learn/${meta.labSlug}`}
      labComplete={progress.complete}
    />
  );
}

/** Shown where the editor would be. */
function Closed({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-md text-center">
      <span className="inline-grid size-16 place-items-center rounded-[18px] bg-[#1d1b29] text-app-violet-soft">{icon}</span>
      <h2 className="mt-5 text-[26px] leading-tight font-bold tracking-tight">{title}</h2>
      <div className="mt-3 text-base leading-relaxed text-app-soft">{children}</div>
    </div>
  );
}
