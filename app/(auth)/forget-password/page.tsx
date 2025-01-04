import Link from 'next/link'
import React from 'react'
import { ForgetPasswordForm } from './_components/forget-password-form'
import { Logo } from '@/components/logo'

const ForgetPasswordPage = () => {
    return (
        <div className="sub-container max-w-[496px] mx-auto ">
            <div className='bg-cardBox bg-cover shadow-lg p-6 rounded-xl'>
                <Link
                    aria-label="100xcoding"
                    href="/"
                    className="flex justify-center  mt-4 mb-6"
                >
                    <Logo />
                </Link>
                <p className="text-center text-lg mb-6">
                    Forget Password
                </p>
                <div className='space-y-4'>
                    <ForgetPasswordForm />
                </div>
            </div>
        </div>

    )
}

export default ForgetPasswordPage