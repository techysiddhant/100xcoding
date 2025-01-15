"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@/lib/zod";
import { toast } from "sonner";
import { ErrorContext } from "better-auth/react";
import { signIn } from "@/lib/auth-client";
import { Form } from "@/components/ui/form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import Link from "next/link";
import { LoadingButton } from "@/components/loading-button";
import { useEffect, useRef } from "react";
export const SignInForm = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callback = searchParams.get("callbackUrl");
    const msg = searchParams.get("msg");
    // Use a ref to ensure the toast is only displayed once
    const hasDisplayedToast = useRef(false);

    useEffect(() => {
        if (msg && !hasDisplayedToast.current) {
            toast.info(msg);
            hasDisplayedToast.current = true;
        }
    }, [msg]); const form = useForm<z.infer<typeof signInSchema>>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });
    const onSubmit = async (values: z.infer<typeof signInSchema>) => {
        await signIn.email(
            {
                email: values.email,
                password: values.password,
            },
            {
                onRequest: () => {
                },
                onSuccess: () => {
                    router.refresh();
                    router.push(callback ? callback : "/");
                    toast.success("Logged in successfully");
                },
                onError: (ctx: ErrorContext) => {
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
                        name="email"
                        label='Email'
                        placeholder="Enter email" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="password"
                        type="password"
                        label='Password'
                        placeholder="Enter password" />
                    <div className="flex items-end justify-end">
                        <Link href="/forget-password" className="  text-xs inline-block">
                            Forget password?
                        </Link>
                    </div>
                    <LoadingButton className="w-full">
                        Sign In
                    </LoadingButton>

                </form>
            </Form>
            <div className="text-center text-sm mt-4">
                Don&apos;t have an account?{" "}
                <Link href="/sign-up" className="underline underline-offset-4">
                    Sign Up
                </Link>
            </div>

        </div>
    )
}
