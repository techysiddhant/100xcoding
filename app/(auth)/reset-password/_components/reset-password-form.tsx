"use client";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { resetPasswordSchema } from "@/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import toast from "react-hot-toast";
import { ErrorContext } from "better-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";


export const ResetPasswordForm = () => {
    const [pending, setPending] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const error = searchParams.get("error");
    const form = useForm<z.infer<typeof resetPasswordSchema>>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });
    const onSubmit = async (data: z.infer<typeof resetPasswordSchema>) => {
        setPending(true);
        const { error } = await authClient.resetPassword({
            newPassword: data.password,
        });
        if (error) {
            toast.error(error.message ?? "Something went wrong.");
        } else {
            form.reset();
            toast.success("Password reset successfully. Please sign in.");
            router.push("/sign-in");
        }
        setPending(false);
    };
    if (error == "INVALID_TOKEN") {
        return (
            <div className="space-y-4">
                <Alert variant={"destructive"}>
                    <Info className="h-4 w-4  " />
                    <AlertTitle>Invalid Url</AlertTitle>
                    <AlertDescription>
                        This password reset link is invalid or has expired.
                    </AlertDescription>

                </Alert>
                <Button asChild className="w-full shad-primary-btn">
                    <Link
                        href="/forget-password"
                    >
                        Go back to forgot password
                    </Link>
                </Button>
            </div>
        )
    }
    return (
        <div className="space-y-4">

            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                >
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="password"
                        type="password"
                        label="Password"
                        placeholder="Enter password" />
                    <CustomFormField fieldType={FormFieldType.INPUT} control={form.control}
                        name="confirmPassword"
                        type="password"
                        label="Confirm Password"
                        placeholder="Enter Confirm Password" />
                    <LoadingButton
                        aria-label="reset up"
                        type="submit"
                        loading={pending}
                        className="w-full tracking-wider font-poppins flex gap-4 shad-primary-btn capitalize py-6 text-base"
                    >
                        Reset Password
                    </LoadingButton>
                </form></Form>

        </div>

    )
}
