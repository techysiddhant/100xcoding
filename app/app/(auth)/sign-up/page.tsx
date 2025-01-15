import { Logo } from '@/components/branding/logo'
import { SocialLogins } from '@/components/social-logins'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import React, { Suspense } from 'react'
import { SignUpForm } from '../_components/sign-up-form'

const SignUpPage = () => {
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
                    <CardTitle className='text-xl'>Welcome 👋</CardTitle>
                    <CardDescription>
                        Sign Up with your Github or Discord account
                    </CardDescription>
                </CardHeader>
                <CardContent className='grid gap-4'>
                    <div className='grid  sm:grid-cols-2 gap-6'>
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
                    <SignUpForm />
                </CardContent>
            </Card>
            <div className="max-w-sm mt-4 text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary  ">
                By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                and <a href="#">Privacy Policy</a>.
            </div>
        </div>
    )
}

export default SignUpPage