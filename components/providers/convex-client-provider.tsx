"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode } from "react";
import { ConvexProviderWithAuth } from "convex/react";
import { useAuthFromProviderX } from "./ConvexProviderWithProviderX";
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
    return <ConvexProviderWithAuth client={convex} useAuth={useAuthFromProviderX}>{children}</ConvexProviderWithAuth>;
}