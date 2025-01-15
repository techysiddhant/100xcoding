import { Logo } from '@/components/branding/logo'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ForgotPasswordForm } from '../_components/forgot-password-form'

const ForgotPassword = () => {
    return (
        <div className=" flex h-[80vh] justify-center items-center mx-auto">
            <Card className='w-[300px]'>
                <CardHeader>
                    <Link
                        aria-label="100xcoding"
                        href="/"
                        className="flex justify-center  mt-4 mb-6"
                    >
                        <Logo />
                    </Link>
                    <CardTitle>Forgot Password</CardTitle>
                </CardHeader>
                <CardContent>
                    <ForgotPasswordForm />
                </CardContent>
            </Card>
        </div>
    )
}

export default ForgotPassword