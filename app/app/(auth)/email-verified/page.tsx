import { Logo } from "@/components/branding/logo"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"

const EmailVerifiedPage = () => {
    return (
        <div style={{ width: "inherit" }} className="max-w-sm flex h-[80vh] justify-center items-center mx-auto">
            <Card>
                <CardHeader>
                    <Link
                        aria-label="100xcoding"
                        href="/"
                        className="flex justify-center  mt-4 mb-6"
                    >
                        <Logo />
                    </Link>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center space-y-4">
                    <CheckCircle2 className="h-12 w-12 text-primary" />
                    <h1 className="text-3xl font-bold">Email Verified!</h1>
                    <p className="text-muted-foreground text-center">
                        Thank you for verifying your email address. Your account is now active.
                    </p>

                    <Button asChild className="w-full">
                        <Link href="/">
                            Go to Home
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}

export default EmailVerifiedPage