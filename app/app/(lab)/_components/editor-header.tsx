import { Logo } from '@/components/branding/logo'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export const EditorHeader = () => {
    return (
        <nav className="row-start-1 row-end-2 px-4 pt-3 h-16 bg-black text-white">
            <div className="flex justify-between items-center w-full">
                <Link href={"/"}>
                    <Logo />
                </Link>
                <div className="flex items-center space-x-4">
                    <Button
                        aria-label="exit"
                        asChild
                        className=""
                    >
                        <Link href={"/problems"} aria-label="exit">
                            Exit
                        </Link>
                    </Button>
                </div>
            </div>
        </nav>
    )
}
