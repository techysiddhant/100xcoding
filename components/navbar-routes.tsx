"use client";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

import Link from "next/link";
import { navbarRoutes } from "@/constants";
import { useSession } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Logo } from "./branding/logo";
import { UserMenu } from "./user-menu";
import { ThemeToggler } from "./theme-toggler";

export const NavbarRoutes = () => {
    const {
        data: session,
    } = useSession();
    const user = session?.user;
    return (
        <div className="hidden bg-dark-500/30 lg:flex items-center w-full  py-2 justify-around">
            <div>
                <Link aria-label="100xcoding logo" href="/">
                    <Logo />
                </Link>
            </div>
            <div className="flex gap-8 items-center text-lg ">
                {navbarRoutes.map((route) => {
                    return <NavbarItem key={route.id} {...route} />;
                })}
                <Link href={"https://blogs.100xcoding.com"} aria-label={"blogs"} className={
                    "text-white tracking-wider font-[600]  transition-all hover:text-green-500 "
                }>
                    Blogs
                </Link>
                {
                    user ? (
                        <UserMenu />

                    ) : (
                        <div className="space-x-4">
                            <Button asChild className="shad-primary-btn">
                                <Link href="/sign-up">Sign Up</Link>
                            </Button>
                            <Button asChild className="bg-transparent border border-green-500 text-green-500 hover:bg-green-500 hover:text-white ">
                                <Link href="/sign-in">Sign In</Link>
                            </Button>
                        </div>
                    )
                }
                <ThemeToggler />
            </div>
        </div>
    )
}

const NavbarItem = ({ path, text }: { path: string; text: string }) => {
    const pathname = usePathname();
    const isActive =
        (pathname === "/" && path === "/") ||
        pathname === path ||
        pathname?.startsWith(`${path}/`);

    return (
        <Link href={path} aria-label={text} className={cn(
            "text-white tracking-wider font-[600]  transition-all hover:text-green-500 ",
            isActive && "text-green-500 hover:text-green-300",
        )}>
            {text}
        </Link>
    )
}