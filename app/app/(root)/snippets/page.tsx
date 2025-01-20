import { Hero } from "../_components/snippets/hero";
import { Filter } from "../_components/snippets/filter";
import { SnippetList } from "../_components/snippets/snippet-list";
import db from "@/db";
import { snippet } from "@/db/schema";
import { eq, like } from "drizzle-orm";
import { Suspense } from "react";
interface SearchProps {
    searchParams: {
        q?: string
        language?: string
        view?: string
    }
}
const getSnippets = async ({ language, q }: { language?: string; q?: string }) => {
    const query = db
        .select()
        .from(snippet)
        .orderBy(snippet.createdAt)
        .limit(10);

    if (language) {
        query.where(eq(snippet.language, language));
    }
    if (q) {
        query.where(like(snippet.title, `%${q}%`));
    }
    return await query;
};
//TODO: 1.Add infinite loading 2. add star logic
const SnippetsPage = async ({ searchParams }: SearchProps) => {
    const { view, language, q } = await searchParams;
    const snippets = await getSnippets({ language, q });
    // console.log(snippets);
    return (
        <div className="min-h-screen">
            <div className="relative max-w-7xl mx-auto px-4 py-12">
                <Hero />

                {/* filter section */}
                <Filter />

                {/* snippets grid */}
                <Suspense fallback={<div>Loading...</div>}>
                    <SnippetList snippets={snippets} />
                </Suspense>
            </div>
        </div>
    )
}

export default SnippetsPage