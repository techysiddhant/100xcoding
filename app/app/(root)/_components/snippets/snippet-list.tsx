"use client";
import { Snippet } from "@/db/schema";
import { AnimatePresence, motion } from "framer-motion";
import { Code } from "lucide-react";
import { useSearchParams } from "next/navigation";
import SnippetCard from "./snippet-card";
import { ClearFilter } from "./clear-filter";

export const SnippetList = ({ snippets = [] }: { snippets: Snippet[] }) => {
    const searchParams = useSearchParams();
    const searchQuery = searchParams.get("q");
    const selectedLanguage = searchParams.get("language");
    const view = searchParams.get("view") || "grid";
    return (
        <>



            <motion.div
                className={`grid gap-6 ${view === "grid"
                    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                    : "grid-cols-1 max-w-3xl mx-auto"
                    }`}
                layout
            >
                <AnimatePresence mode="popLayout">
                    {snippets.map((snippet) => (
                        <SnippetCard key={snippet.id} snippet={snippet} />
                    ))}
                </AnimatePresence>
            </motion.div>


            {/* edge case: empty state */}
            {snippets.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative max-w-md mx-auto mt-20 p-8 rounded-2xl overflow-hidden"
                >
                    <div className="text-center">
                        <div
                            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br 
                from-blue-500/10 to-purple-500/10 ring-1 ring-white/10 mb-6"
                        >
                            <Code className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-medium text-white mb-3">No snippets found</h3>
                        <p className="text-gray-400 mb-6">
                            {searchQuery || selectedLanguage
                                ? "Try adjusting your search query or filters"
                                : "Be the first to share a code snippet with the community"}
                        </p>

                        {(searchQuery || selectedLanguage) && (
                            <ClearFilter />
                        )}
                    </div>
                </motion.div>
            )}
        </>
    )
}
