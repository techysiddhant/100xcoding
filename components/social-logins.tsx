"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { FaDiscord, FaGithub } from "react-icons/fa";
import { LoadingButton } from "./loading-button";

export const SocialLogins = () => {
    const [pending, setPending] = useState(false);
    const handleSubmitGithub = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = await authClient.signIn.social({
            provider: "github",
        }, {
            onRequest: () => {
                setPending(true);
            },
            onSuccess: () => {
                console.log("success");
                // toast({
                //     title: "Account created",
                //     description:
                //         "Your account has been created. Check your email for a verification link.",
                // });
            },
            onError: (ctx) => {
                console.log("error", ctx);
                // toast({
                //     title: "Something went wrong",
                //     description: ctx.error.message ?? "Something went wrong.",
                // });
            },
        }
        )
    }
    const handleSubmitDiscord = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = await authClient.signIn.social({
            provider: "discord",
        }, {
            onRequest: () => {
                setPending(true);
            },
            onSuccess: () => {
                console.log("success");
                // toast({
                //     title: "Account created",
                //     description:
                //         "Your account has been created. Check your email for a verification link.",
                // });
            },
            onError: (ctx) => {
                console.log("error", ctx);
                // toast({
                //     title: "Something went wrong",
                //     description: ctx.error.message ?? "Something went wrong.",
                // });
            },
        }
        )
    }
    return (
        <>
            <form onSubmit={handleSubmitGithub}>
                <LoadingButton
                    aria-label="Log in using GitHub"
                    type="submit"
                    loading={pending}
                    variant={"default"}
                    className="w-full tracking-wide text-white bg-dark-200 flex items-center gap-4 text-base py-6" >
                    <FaGithub className="size-[1.5rem!important]" />
                    <span>Log in using GitHub</span>
                </LoadingButton>
            </form>
            <form onSubmit={handleSubmitDiscord}>
                <LoadingButton
                    aria-label="Log in using Discord"
                    type="submit"
                    variant={"default"}
                    loading={pending}
                    className="w-full text-white tracking-wide bg-[#5865F2] hover:bg-[#5865F2]/60 flex items-center gap-4  py-6" >
                    <FaDiscord className="size-[1.5rem!important]" />
                    <span className="text-base">Log in using Discord</span>
                </LoadingButton>
            </form>
        </>
    )
}
