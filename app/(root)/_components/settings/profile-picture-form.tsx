"use client";
import { updateProfilePhoto } from '@/actions/settings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button';
import { Pencil, } from 'lucide-react';
import { useEffect, useState } from 'react'
import { z } from 'zod';
import { profilePhotoSchema } from '@/lib/zod';
import { authClient } from '@/lib/auth-client';
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { getImageUrl } from '@/lib/utils';
import { LoadingButton } from '@/components/loading-button';
export const ProfilePictureForm = () => {
    const {
        data: session,
    } = authClient.useSession();
    const user = session?.user;
    const defaultImage = user?.image ? getImageUrl(user?.image) : `https://avatar.vercel.sh/${user?.name}.svg?text=${user?.name.slice(0, 1).toUpperCase()}`
    const [avatarUrl, setAvatarUrl] = useState<string>("");
    useEffect(() => {
        setAvatarUrl(defaultImage);
    }, [user, session])
    const router = useRouter();
    const form = useForm<z.infer<typeof profilePhotoSchema>>({
        resolver: zodResolver(profilePhotoSchema),
        defaultValues: { image: undefined },

    });
    async function onSubmit(values: z.infer<typeof profilePhotoSchema>) {
        if (values.image) {
            const result = await updateProfilePhoto(values);
            if (result.success) {
                authClient.updateUser({ image: result.image });
                toast.success("Profile picture updated successfully.");
                router.refresh();
            } else {
                toast.error(result.message);
                toast.error(result?.error);
            }
        }
    }
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-6 text-white">
                <div className=" relative p-2">
                    <Button className='absolute  top-0 right-0 z-10 rounded-full bg-slate-300  text-dark-500 p-0 w-9 h-9 hover:bg-green-600  hover:text-green-500'>
                        <Pencil className='h-4 w-4 ml-2' />
                        <FormField
                            control={form.control}
                            name="image"
                            render={({ field }) => (
                                <FormItem className='w-full'>
                                    <FormControl>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const fileInput = e.target;
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
                                                    if (!validTypes.includes(file.type)) {
                                                        fileInput.value = "";
                                                        toast.error("Only PNG, JPEG, JPG formats are allowed");
                                                        return;
                                                    }
                                                    if (file.size > 1024 * 1024) {
                                                        fileInput.value = "";
                                                        toast.error("File size must be less than 1 MB");
                                                        return;
                                                    }
                                                    field.onChange(file); // Pass the single file to the form
                                                } else {
                                                    field.onChange(undefined); // Clear the field if no file is selected
                                                }
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />

                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </Button>
                    <Avatar className="h-24 w-24 ">
                        <AvatarImage src={avatarUrl} />
                        <AvatarFallback className="bg-dark-400">
                            {!avatarUrl && 'JD'}
                        </AvatarFallback>
                    </Avatar>
                </div>
                <div className="space-y-2">
                    <div>
                        <h3 className="text-sm font-medium">Profile Picture</h3>
                        <p className="text-sm text-slate-300">
                            Upload a new profile picture
                        </p>
                    </div>

                    <div className="flex gap-4">
                        <div className='flex items-center gap-2'>
                            <LoadingButton loading={form.formState.isSubmitting}>
                                Save
                            </LoadingButton>
                        </div>

                        {/* {avatarUrl && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setAvatarUrl('')}
                            >
                                Remove
                            </Button>
                        )} */}
                    </div>
                </div>

            </form>


        </Form >

    )
}
