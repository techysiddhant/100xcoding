import { Logo } from '@/components/branding/logo'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ResetPasswordForm } from '../_components/reset-password-form'
import { Suspense } from 'react'

const ResetPasswordPage = () => {
    return (
        <div className=" flex h-[80vh] justify-center items-center mx-auto">
            <Card className='w-[300px] '>
                <CardHeader>
                    <Link
                        aria-label="100xcoding"
                        href="/"
                        className="flex justify-center  mt-4 mb-6"
                    >
                        <Logo />
                    </Link>
                    <CardTitle className='text-center'>Reset Password</CardTitle>
                </CardHeader>
                <CardContent>
                    <Suspense>
                        <ResetPasswordForm />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    )
}

export default ResetPasswordPage