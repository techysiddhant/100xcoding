"use client";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { forgotPasswordSchema } from "@/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import toast from "react-hot-toast";
import { ErrorContext } from "better-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export const ForgetPasswordForm = () => {
    const [pending, setPending] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const form = useForm<z.infer<typeof forgotPasswordSchema>>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (values: z.infer<typeof forgotPasswordSchema>) => {
        await authClient.forgetPassword(
            {
                email: values.email,
                redirectTo: "/reset-password",
            },
            {
                onRequest: () => {
                    setPending(true);
                },
                onSuccess: () => {
                    form.reset();
                    setMessage("If an account exists with this email, you will receive a password reset link.");
                    toast.success("If an account exists with this email, you will receive a password reset link.", {
                        removeDelay: 5000
                    })
                },
                onError: (ctx: ErrorContext) => {
                    toast.error(ctx.error.message ?? "Something went wrong.")
                },
            }
        );
        setPending(false);
    };

    return (
        <div className="space-y-4">

            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                >   {
                        message && (
                            <Alert className="bg-transparent border border-green-500 text-green-500">
                                <Info className="h-4 w-4 text-[#24AE73!important] " />
                                <AlertTitle>Reset Link Send Successfully!</AlertTitle>
                                <AlertDescription>
                                    {message}
                                </AlertDescription>
                            </Alert>
                        )
                    }
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="email"
                        label="Email"
                        placeholder="Enter email" />
                    <LoadingButton
                        aria-label="sign up"
                        type="submit"
                        loading={pending}
                        className="w-full tracking-wider font-poppins flex gap-4 shad-primary-btn capitalize py-6 text-base"
                    >
                        Forget Password
                    </LoadingButton>
                </form></Form>

        </div>
    )
}
