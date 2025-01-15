"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema } from "@/lib/zod";
import { toast } from "sonner";
import { ErrorContext } from "better-auth/react";
import { signUp } from "@/lib/auth-client";
import { Form } from "@/components/ui/form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import Link from "next/link";
import { LoadingButton } from "@/components/loading-button";
export const SignUpForm = () => {
    const form = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            email: "",
            password: "",
            name: "",
        },
    });
    const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
        await signUp.email(
            {
                email: values.email,
                password: values.password,
                name: values.name
            },
            {
                onRequest: () => {
                },
                onSuccess: () => {
                    form.reset();
                    toast.success("Your account has been created. Check your email for a verification link.");
                },
                onError: (ctx: ErrorContext) => {
                    console.log(ctx);
                    form.setError("email", {
                        type: "manual",
                        message: ctx.error.message
                    })
                    toast.error(ctx.error.message ?? "Something went wrong.");
                },
            }
        );
    };
    return (
        <div>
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
                        label='Email'
                        placeholder="Enter email" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="password"
                        type="password"
                        label='Password'
                        placeholder="Enter password" />
                    <LoadingButton className="w-full">
                        Create Account
                    </LoadingButton>

                </form>
            </Form>
            <div className="text-center text-sm mt-4">
                Already have an account?{" "}
                <Link href="/sign-in" className="underline underline-offset-4">
                    Sign In
                </Link>
            </div>

        </div>
    )
}
