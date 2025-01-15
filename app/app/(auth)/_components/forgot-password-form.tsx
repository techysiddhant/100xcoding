"use client";

import { CustomFormField } from "@/components/custom-form-field";
import { LoadingButton } from "@/components/loading-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema } from "@/lib/zod";
import { FormFieldType } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorContext } from "better-auth/react";
import { Info } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export const ForgotPasswordForm = () => {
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
                },
                onSuccess: () => {
                    form.reset();
                    setMessage("If an account exists with this email, you will receive a password reset link.");
                    toast.success("If an account exists with this email, you will receive a password reset link.")
                },
                onError: (ctx: ErrorContext) => {
                    toast.error(ctx.error.message ?? "Something went wrong.")
                },
            }
        );
    };
    return (
        <div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4">
                    {
                        message && (
                            <Alert className="bg-transparent border border-primary text-primary">
                                <Info className="h-4 w-4  " />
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
                    <LoadingButton className="w-full" aria-label="sign up"
                        type="submit">
                        Forgot Password
                    </LoadingButton>
                </form>
            </Form>
        </div>
    )
}
