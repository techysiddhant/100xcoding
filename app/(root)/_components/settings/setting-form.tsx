"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfilePictureForm } from "./profile-picture-form";

export const SettingForm = () => {
    return (
        <Card className="p-6 bg-dark-500 rounded-xl border-none text-white ">
            <form className="space-y-8">
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-semibold">Profile Information</h2>
                        <p className="text-sm text-slate-300">
                            Update your profile information and manage your account
                        </p>
                    </div>
                    <ProfilePictureForm />
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="johndoe"
                                // disabled={isLoading}
                                defaultValue=""
                            />
                            <p className="text-xs text-muted-foreground">
                                This is your public display name
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                                id="fullName"
                                placeholder="John Doe"
                                // disabled={isLoading}
                                defaultValue=""
                            />
                        </div>

                    </div>
                </div>
                <div className="flex justify-end">
                    <Button
                        type="submit"
                        // disabled={isLoading}
                        className="bg-[#24AE73] hover:bg-[#1e9862]"
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Card>
    )
}
