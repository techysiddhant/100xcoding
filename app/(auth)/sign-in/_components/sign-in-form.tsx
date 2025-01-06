"use client";
import { SocialLogins } from '@/components/social-logins'
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { Suspense, useState } from "react";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import { signInSchema } from '@/lib/zod';
import { ErrorContext } from 'better-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
export const SignInForm = () => {
    const [pending, setPending] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const callback = searchParams.get("callbackUrl");
    console.log("1", callback);
    const form = useForm<z.infer<typeof signInSchema>>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });
    const onSubmit = async (values: z.infer<typeof signInSchema>) => {
        await authClient.signIn.email(
            {
                email: values.email,
                password: values.password,
                // callbackURL: callback ? callback : "/",
            },
            {
                onRequest: () => {
                    setPending(true);
                },
                onSuccess: () => {
                    router.push(callback ? callback : "/");
                    router.refresh();
                    toast.success("Logged in successfully");
                },
                onError: (ctx: ErrorContext) => {
                    toast.error(ctx.error.message ?? "Something went wrong.", { removeDelay: 2000 });
                },
            }
        );
        setPending(false);
    };

    return (
        <div className="space-y-4">
            <Suspense fallback={<div>Loading...</div>}>
                <SocialLogins />
            </Suspense>
            <div className="text-center relative after:bg-white after:absolute after:top-1/2 after:left-0 after:w-full after:h-[2px] after:z-0">
                <span className="relative capitalize z-10 inline-block bg-[#1F2527] px-4 my-2">
                    Or continue with
                </span>
            </div>

            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                >
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="email"
                        label='Email'
                        placeholder="Enter email" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="password"
                        type="password"
                        label='Password'
                        placeholder="Enter password" />
                    <div className="flex items-end justify-end">
                        <Link href="/forget-password" className="text-slate-400  text-xs inline-block">
                            Forget password?
                        </Link>
                    </div>
                    <LoadingButton
                        aria-label="sign up"
                        type="submit"
                        loading={pending}
                        className="w-full tracking-wider font-poppins flex gap-4 shad-primary-btn capitalize py-6 text-base"
                    >
                        Sign In
                    </LoadingButton>

                </form></Form>
            <Link href="/sign-up" className="text-white/90  text-center block mt-4">
                Don't have an account ? <span className="text-green-500 hover:underline">Sign Up</span>
            </Link>
        </div>
    )
}
