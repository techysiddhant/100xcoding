import { Logo } from '@/components/branding/logo'
import { SocialLogins } from '@/components/social-logins'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import React, { Suspense } from 'react'
import { SignInForm } from '../_components/sign-in-form'
import LoadingCircle from '@/components/icons/loading-circle'

const SignInPage = () => {
    return (
        <div className="flex flex-col items-center justify-center mx-auto ">
            <Link
                aria-label="100xcoding"
                href="/"
                className="flex justify-center  mt-4 mb-6"
            >
                <Logo />
            </Link>
            <Card>
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className='text-xl'>Welcome back</CardTitle>
                    <CardDescription>
                        Sign In with your Github or Discord account
                    </CardDescription>
                </CardHeader>
                <CardContent className='grid gap-4'>
                    <div className='grid  lg:grid-cols-2 gap-6'>
                        <Suspense>
                            <SocialLogins />
                        </Suspense>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                                Or continue with
                            </span>
                        </div>
                    </div>
                    <Suspense fallback={<LoadingCircle dimensions='h-6 w-6' />}>
                        <SignInForm />
                    </Suspense>
                </CardContent>
            </Card>

        </div>

    )
}

export default SignInPage