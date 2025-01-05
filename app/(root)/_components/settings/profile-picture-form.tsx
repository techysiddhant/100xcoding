"use client";
import { updateProfilePhoto } from '@/actions/settings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import React, { useActionState, useState } from 'react'
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod";
import { z } from 'zod';
import { profilePhotoSchema } from '@/lib/zod';

export const ProfilePictureForm = () => {
    const [avatarUrl, setAvatarUrl] = useState<string>('');
    const [lastResult, action] = useActionState(updateProfilePhoto, undefined);

    const [form, fields] = useForm({
        lastResult,

        onValidate({ formData }) {
            return parseWithZod(formData, {
                schema: profilePhotoSchema,
            });
        },

        shouldValidate: "onBlur",
        shouldRevalidate: "onInput",
    });
    return (
        <div className="flex items-center gap-6 text-white">
            <Avatar className="h-24 w-24 ">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="bg-dark-400">
                    {!avatarUrl && 'JD'}
                </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
                <div>
                    <h3 className="text-sm font-medium">Profile Picture</h3>
                    <p className="text-sm text-slate-300">
                        Upload a new profile picture
                    </p>
                </div>

                <div className="flex gap-4">
                    <form id={form.id} onSubmit={form.onSubmit} action={action} className='flex items-center gap-2'>
                        <Button
                            variant="outline"
                            size="sm"
                            className="relative bg-green-600 text-green-400 border-none"
                        // onClick={() => document.getElementById('avatar-upload')?.click()}
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Image
                            <input
                                name={fields.image.name}
                                key={fields.image.key} id="avatar-upload"
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            // onChange={handleFileChange}
                            />
                        </Button>
                        <Button type='submit' size="sm">
                            Save
                        </Button>
                    </form>

                    {avatarUrl && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setAvatarUrl('')}
                        >
                            Remove
                        </Button>
                    )}
                </div>
            </div>
        </div>

    )
}
