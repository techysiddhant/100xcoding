"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { FaDiscord, FaGithub } from "react-icons/fa";
import { LoadingButton } from "./loading-button";
import toast from "react-hot-toast";
import { useSearchParams } from "next/navigation";

export const SocialLogins = () => {
    const [pending, setPending] = useState(false);
    const searchParams = useSearchParams();
    const callback = searchParams.get("callbackUrl");
    const handleSubmitGithub = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await authClient.signIn.social({
            provider: "github",
            callbackURL: callback ? callback : "/",
        }, {
            onRequest: () => {
                setPending(true);
            },
            onSuccess: () => {
                toast.success("Logged in successfully");
            },
            onError: (ctx) => {
                toast.error(ctx.error.message ?? "Something went wrong.");
            },
        }
        )
    }
    const handleSubmitDiscord = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await authClient.signIn.social({
            provider: "discord",
            callbackURL: callback ? callback : "/",
        }, {
            onRequest: () => {
                setPending(true);
            },
            onSuccess: () => {
                toast.success("Logged in successfully");
            },
            onError: (ctx) => {
                toast.error(ctx.error.message ?? "Something went wrong.");
            },
        }
        )
    }
    return (
        <>
            <form onSubmit={handleSubmitGithub}>
                <LoadingButton
                    aria-label="Continue with GitHub"
                    type="submit"
                    loading={pending}
                    variant={"default"}
                    className="w-full tracking-wide text-white bg-dark-200 flex items-center gap-4 text-base py-6" >
                    <FaGithub className="size-[1.5rem!important]" />
                    <span>Continue with GitHub</span>
                </LoadingButton>
            </form>
            <form onSubmit={handleSubmitDiscord}>
                <LoadingButton
                    aria-label="Continue with Discord"
                    type="submit"
                    variant={"default"}
                    loading={pending}
                    className="w-full text-white tracking-wide bg-[#5865F2] hover:bg-[#5865F2]/60 flex items-center gap-4  py-6" >
                    <FaDiscord className="size-[1.5rem!important]" />
                    <span className="text-base">Continue with Discord</span>
                </LoadingButton>
            </form>
        </>
    )
}
