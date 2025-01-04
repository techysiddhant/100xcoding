import Link from 'next/link'
import { SignUpForm } from './_components/sign-up-form'
import { Logo } from '@/components/logo'

const SignUp = () => {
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
                    Welcome 👋
                    <br />
                    <span className='text-green-500 font-bold tracking-wide'>Sign Up</span> to unlock access to{" "}
                    <span className="font-bold">100xCoding!</span>
                </p>
                <div className='space-y-4'>
                    <SignUpForm />
                </div>
            </div>
        </div>
    )
}

export default SignUp