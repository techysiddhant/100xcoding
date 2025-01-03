import Link from 'next/link'
import { SignUpForm } from './_components/sign-up-form'

const SignUp = () => {
    return (
        <div style={{ width: "inherit" }} className="sub-container max-w-[496px] mx-auto">
            <div className='bg-cardBox bg-cover shadow-lg p-6 rounded-xl'>
                <Link
                    aria-label="100xcoding"
                    href="/"
                    className="flex justify-center  mt-4 mb-6"
                >
                    {/* <Logo /> */}
                    logo
                </Link>
                <p className="text-center text-lg mb-6">
                    Welcome 👋
                    <br />
                    Login to unlock access to{" "}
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