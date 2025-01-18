"use client";

import { Cta } from "@/components/home/cta";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { useSession } from "@/lib/auth-client";

const HomePage = () => {
    const { data: session } = useSession();

    return (
        <div>
            <Hero />
            <HowItWorks />
            <Cta />
            <Faq />
        </div>
    )
}

export default HomePage