import Link from 'next/link'
import { ResetPasswordForm } from './_components/reset-password-form'
import { Suspense } from 'react'
import { Logo } from '@/components/logo'

const ResetPasswordPage = () => {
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
                    Reset Password
                </p>
                <div className='space-y-4'>
                    <Suspense fallback={<div>Loading...</div>}>
                        <ResetPasswordForm />
                    </Suspense>
                </div>
            </div>
        </div>
    )
}

export default ResetPasswordPage