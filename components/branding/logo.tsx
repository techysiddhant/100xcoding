"use client";

import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";

export const Logo = () => {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Ensure this component only hydrates on the client
    useEffect(() => {
        setMounted(true);
    }, []);

    // Fallback logo for SSR to avoid mismatch
    const logoSrc = !mounted
        ? "/logo.svg" // Default light logo
        : theme === "dark"
            ? "/logo-dark.svg"
            : "/logo.svg";

    return (
        <Image
            src={logoSrc}
            alt="100xcoding logo"
            width={200}
            height={50}
            priority // Improves performance
        />
    );
};
