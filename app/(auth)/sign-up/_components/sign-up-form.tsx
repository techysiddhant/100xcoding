"use client";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { Suspense, useState } from "react";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { signUpSchema } from "@/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import { SocialLogins } from "@/components/social-logins";
import toast from "react-hot-toast";
import Link from "next/link";
export const SignUpForm = () => {
    const [pending, setPending] = useState(false);
    const form = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            email: "",
            password: "",
            name: "",
        },
    });

    const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
        await authClient.signUp.email(
            {
                email: values.email,
                password: values.password,
                name: values.name,
            },
            {
                onRequest: () => {
                    setPending(true);
                },
                onSuccess: () => {
                    form.reset();
                    toast.success("Your account has been created. Check your email for a verification link.", {
                        removeDelay: 5000
                    })
                },
                onError: (ctx) => {
                    form.setError("email", {
                        type: "manual",
                        message: ctx.error.message
                    })
                    toast.error(ctx.error.message ?? "Something went wrong.")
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
                        name="name"
                        label="Name"
                        placeholder="Enter name" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="email"
                        label="Email"
                        placeholder="Enter email" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="password"
                        type="password"
                        label="Password"
                        placeholder="Enter password" />
                    <LoadingButton
                        aria-label="sign up"
                        type="submit"
                        loading={pending}
                        className="w-full tracking-wider font-poppins flex gap-4 shad-primary-btn capitalize py-6 text-base"
                    >
                        Sign Up
                    </LoadingButton>
                </form></Form>
            <small className="block text-center mt-6 px-6 text-xs">
                By clicking &#34;{"Sign up"}&#34; above, you agree to our{" "}
                <Link
                    aria-label="terms-of-service"
                    className="text-[#6665E5] "
                    href="/terms"
                >
                    Terms of service
                </Link>{" "}
                and acknowledge our{" "}
                <Link
                    aria-label="privacy-policy"
                    className="text-[#6665E5]"
                    href="/privacy-policy"
                >
                    Privacy Policy.
                </Link>
            </small>
            <Link href="/sign-in" className="text-white/90  text-center block mt-4">
                Already have an account? <span className="text-green-500 hover:underline">Sign in</span>
            </Link>
        </div>
    )
}
