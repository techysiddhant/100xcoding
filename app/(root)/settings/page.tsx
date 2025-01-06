import React from 'react'
import { SettingForm } from '../_components/settings/setting-form'
import { getSession } from '@/lib/getSession'
import { redirect } from 'next/navigation';

const SettingsPage = async () => {
    const session = await getSession();
    if (!session) return redirect("/sign-in?callbackUrl=/settings");
    return (
        <div className='container mx-auto px-4 py-8 text-white'>
            <div className="space-y-4">
                <h1 className="text-4xl font-bold">Settings</h1>
                <p className="text-dark-600">
                    Manage your account settings and preferences
                </p>
                <div className="mt-8">
                    <SettingForm />
                </div>
            </div>
        </div>
    )
}

export default SettingsPage