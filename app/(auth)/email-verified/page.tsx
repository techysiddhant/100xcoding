import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"

const EmailVerifiedPage = () => {
    return (
        <div style={{ width: "inherit" }} className="sub-container max-w-[496px] mx-auto">
            <div className='bg-cardBox bg-cover shadow-lg p-6 rounded-xl'>
                <Link
                    aria-label="100xcoding"
                    href="/"
                    className="flex justify-center  mt-4 mb-6"
                >
                    <Logo />
                </Link>
                <div className='space-y-4 flex flex-col items-center'>
                    <CheckCircle2 className="h-12 w-12 text-[#24AE73]" />
                    <h1 className="text-3xl font-bold">Email Verified!</h1>
                    <p className="text-slate-400 text-center">
                        Thank you for verifying your email address. Your account is now active.
                    </p>

                    <Button asChild className="w-full shad-primary-btn">
                        <Link href="/">
                            Go to Home
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default EmailVerifiedPage