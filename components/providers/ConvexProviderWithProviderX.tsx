"use client";

import { authClient } from "@/lib/auth-client";
import { getSession } from "@/lib/getSession";
import { useCallback, useMemo } from "react";

export function useAuthFromProviderX() {
    // const { isLoading, isAuthenticated, getToken } = useProviderXAuth();
    const { data: session, isPending } = authClient.useSession();
    const fetchAccessToken = useCallback(
        async ({ forceRefreshToken = false }) => {
            // Here you can do whatever transformation to get the ID Token
            // or null
            // Make sure to fetch a new token when `forceRefreshToken` is true
            if (forceRefreshToken) {
                const data = await getSession();
                return data?.session?.id ?? null;
            }
            return session ?? null;
        },
        // If `getToken` isn't correctly memoized
        // remove it from this dependency array
        [session],
    );
    return useMemo(
        () => ({
            // Whether the auth provider is in a loading state
            isLoading: isPending,
            // Whether the auth provider has the user signed in
            isAuthenticated: !!session?.user,
            // The async function to fetch the ID token
            fetchAccessToken,
        }),
        [isPending, session, fetchAccessToken],
    );
}