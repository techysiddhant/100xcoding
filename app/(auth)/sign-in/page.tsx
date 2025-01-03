import Link from "next/link"
import { SignInForm } from "./_components/sign-in-form"


const SignIn = () => {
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
                    Sign In to unlock access to{" "}
                    <span className="font-bold">100xCoding!</span>
                </p>
                <div className='space-y-4'>
                    <SignInForm />
                </div>
            </div>
        </div>
    )
}

export default SignIn