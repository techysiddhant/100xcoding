"use client";
import { Card } from "@/components/ui/card";
import { ProfilePictureForm } from "./profile-picture-form";
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
    Form,
} from "@/components/ui/form"
import { CustomFormField } from "@/components/custom-form-field";
import { FormFieldType } from "@/types";
import { LoadingButton } from "@/components/loading-button";
import { authClient } from "@/lib/auth-client";
import { useEffect } from "react";
import toast from "react-hot-toast";
const formSchema = z.object({
    username: z.string()
        .max(20, "Username must be 20 characters or fewer.")
        .regex(/^[a-z0-9]+$/, "Username can only contain lowercase letters and numbers.")
        .transform((val) => val.toLowerCase()),
    name: z.string({ required_error: "Name is required" })
        .min(1, "Name is required")
        .max(50, "Name must be less than 50 characters")
})
export const SettingForm = () => {
    const { data: session } = authClient.useSession();
    const user = session?.user;
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: user?.username || "",
            name: user?.name || "",
        },
    });

    useEffect(() => {
        form.setValue("username", user?.username || "");
        form.setValue("name", user?.name || "");
    }, [session])
    async function onSubmit(values: z.infer<typeof formSchema>) {
        const resp = await authClient.updateUser(values);
        if (resp.error?.status == 500) {
            form.setError("username", {
                type: "manual",
                message: "Username already exists"
            })
            toast.error("Username already exists");
        } else {
            toast.success("Profile updated");
        }
    }
    return (
        <Card className="p-6 bg-dark-500 rounded-xl border-none text-white ">
            <div className="space-y-8">
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-semibold">Profile Information</h2>
                        <p className="text-sm text-slate-300">
                            Update your profile information and manage your account
                        </p>
                    </div>
                    <ProfilePictureForm />
                    <Form {...form} >
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <CustomFormField label="Username" name="username" control={form.control} fieldType={FormFieldType.INPUT} placeholder="johndoe" />
                                </div>
                                <div>
                                    <CustomFormField label="Name" name="name" control={form.control} fieldType={FormFieldType.INPUT} placeholder="John Doe" />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <LoadingButton
                                    type="submit"
                                    loading={form.formState.isSubmitting}
                                    className="bg-[#24AE73] hover:bg-[#1e9862]"
                                >
                                    Save Changes
                                </LoadingButton>
                            </div>

                        </form>
                    </Form>

                </div>
            </div>
        </Card>
    )
}
