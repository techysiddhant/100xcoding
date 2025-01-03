"use client";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { signUpSchema } from "@/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import { SocialLogins } from "@/components/social-logins";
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
                    console.log("success");
                    // toast({
                    // 	title: "Account created",
                    // 	description:
                    // 		"Your account has been created. Check your email for a verification link.",
                    // });
                },
                onError: (ctx) => {
                    console.log("error", ctx);
                    // toast({
                    // 	title: "Something went wrong",
                    // 	description: ctx.error.message ?? "Something went wrong.",
                    // });
                },
            }
        );
        setPending(false);
    };
    return (
        <div className="space-y-4">
            <SocialLogins />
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
        </div>
    )
}
