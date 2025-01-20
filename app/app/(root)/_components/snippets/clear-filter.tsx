"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import qs from "query-string";

export const ClearFilter = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const clearFilters = () => {
        const currentParams = qs.parse(searchParams.toString());

        // Retain only the "view" parameter
        const updatedParams = {
            view: currentParams.view,
        };

        // Construct the updated query string
        const queryString = qs.stringify(updatedParams, { skipNull: true, skipEmptyString: true });

        // Update the URL
        router.push(`?${queryString}`);
    };

    return (
        <button
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#262637] text-gray-300 hover:text-white rounded-lg 
        transition-colors"
        >
            <X className="w-4 h-4" />
            Clear all filters
        </button>
    );
};
