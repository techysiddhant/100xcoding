"use client";

import { Grid, Layers, Search, Tag, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import qs from "query-string";

export const Filter = () => {
    const popularLanguages = [
        "javascript",
        "typescript",
        "python",
        "java",
        "c++",
        "c",
        "html",
        "css",
        "ruby",
        "php",
        "swift",
        "kotlin",
        "go",
    ];

    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

    const language = searchParams.get("language");
    const view = searchParams.get("view") || "grid";

    // Debounced function for updating query parameters
    const handleSearch = useDebouncedCallback((query: string) => {
        const url = qs.stringifyUrl(
            {
                url: pathname,
                query: {
                    view,
                    language,
                    q: query,
                },
            },
            { skipNull: true, skipEmptyString: true }
        );
        router.push(url);
    }, 500);

    const toggleLanguage = (lang: string) => {
        const currentParams = qs.parse(searchParams.toString());

        // Toggle the selected language
        const updatedParams = {
            ...currentParams,
            language: currentParams.language === lang ? undefined : lang,
        };

        // Construct the updated query string and navigate
        const queryString = qs.stringify(updatedParams, { skipNull: true, skipEmptyString: true });
        router.push(`${pathname}?${queryString}`);
    };

    return (
        <div className="relative max-w-5xl mx-auto mb-12 space-y-6">
            <div className="relative group">
                {/* <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500" /> */}
                <div className="relative flex items-center">
                    <Search className="absolute left-4 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search snippets by title"
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-4   
              rounded-xl border  hover:border-primary transition-all duration-200
              placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
            </div>

            {/* filters bar */}
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg ring-1 ">
                    <Tag className="w-4 h-4 " />
                    <span className="text-sm ">Languages:</span>
                </div>
                {popularLanguages.map((lang) => (
                    <button
                        key={lang}
                        onClick={() => toggleLanguage(lang)}
                        className={`
              group relative px-3 py-1.5 rounded-lg transition-all duration-200
              ${language === lang
                                ? "text-blue-400 bg-blue-500/10 ring-2 ring-blue-500/50"
                                : "text-gray-700 dark:text-secondary-foreground hover:text-primary-foreground bg-muted hover:bg-primary  ring-1"
                            }
            `}
                    >
                        <div className="flex items-center gap-2">
                            <img src={`/${lang}.png`} alt={lang} className="w-4 h-4 object-contain" />
                            <span className="text-sm">{lang}</span>
                        </div>
                    </button>
                ))}
                {language && (
                    <button
                        onClick={() => toggleLanguage(language)}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-gray-300 transition-colors"
                    >
                        <X className="w-3 h-3" />
                        Clear
                    </button>
                )}
                <div className="ml-auto flex items-center gap-3">
                    <span className="text-sm text-gray-500">Snippets found</span>

                    {/* view toggle */}
                    <div className="flex items-center gap-1 p-1  dark:bg-[#1e1e2e] rounded-lg ring-1 dark:ring-gray-800">
                        <button
                            onClick={() =>
                                router.push(
                                    qs.stringifyUrl({
                                        url: pathname,
                                        query: { view: "grid", language },
                                    })
                                )
                            }
                            className={`p-2 rounded-md transition-all ${view === "grid"
                                ? "bg-green-500/20 text-green-400"
                                : "dark:hover:text-gray-400 hover:text-gray-300 dark:hover:bg-[#262637] hover:text-primary-foreground hover:bg-primary"
                                }`}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() =>
                                router.push(
                                    qs.stringifyUrl({
                                        url: pathname,
                                        query: { view: "list", language },
                                    })
                                )
                            }
                            className={`p-2 rounded-md transition-all ${view === "list"
                                ? "bg-green-500/20 text-green-400"
                                : "dark:hover:text-gray-400 hover:text-gray-300 hover:bg-primary hover:text-primary-foreground dark:hover:bg-[#262637]"
                                }`}
                        >
                            <Layers className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
