"use client";

import { CustomFormField } from "@/components/custom-form-field";
import { LoadingButton } from "@/components/loading-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema } from "@/lib/zod";
import { FormFieldType } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export const ResetPasswordForm = () => {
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
        <div>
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
                        className="w-full"
                    >
                        Reset Password
                    </LoadingButton>
                </form>
            </Form>
        </div>
    )
}
