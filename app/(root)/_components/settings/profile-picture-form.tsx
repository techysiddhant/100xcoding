import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import React, { useState } from 'react'

export const ProfilePictureForm = () => {
    const [avatarUrl, setAvatarUrl] = useState<string>('');

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (file) {
            // In a real app, you would upload the file to your storage service
            // For now, we'll just create a local URL
            const url = URL.createObjectURL(file);
            setAvatarUrl(url);
        }
    }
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
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="relative bg-green-600 text-green-400 border-none"
                        onClick={() => document.getElementById('avatar-upload')?.click()}
                    >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Image
                        <input
                            id="avatar-upload"
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                        />
                    </Button>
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
