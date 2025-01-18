"use client";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { mobileNavbarRoutes } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { BookOpen, Menu } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import { UserMenu } from "./user-menu";
import { Logo } from "./branding/logo";

export const MobileNavbar = () => {
    const {
        data: session,
    } = authClient.useSession();
    const user = session?.user;
    return (
        <div className="bg-cb-500/30 lg:hidden flex justify-between items-center gap-6 py-3 px-2">
            <div className="flex items-center gap-4">
                <Sheet>
                    <SheetTrigger aria-label="menu"
                        className=" z-30  hover:opacity-75 transition flex gap-6 items-center">
                        <Menu className="text-white" size={28} />
                    </SheetTrigger>
                    <SheetContent className="bg-cb-200 text-white border-green-500"
                        side={"left"}>
                        <SheetHeader>
                            <SheetTitle>
                                <Logo />
                            </SheetTitle>
                            <SheetDescription className="hidden">Explore the site</SheetDescription>
                        </SheetHeader>
                        <div className="flex flex-col py-10 justify-between  h-full">
                            <ul className="flex flex-col  gap-6 ">
                                {mobileNavbarRoutes.map((route) => {
                                    return (
                                        <Link
                                            aria-label={route.text}
                                            href={route.path}
                                            key={route.id}
                                            className="flex gap-4 items-center font-medium tracking-wide transition hover:text-green-500"
                                        >
                                            <span>{<route.symbol size={23} />}</span>
                                            <li>{route.text}</li>
                                        </Link>
                                    );
                                })}
                                <Link
                                    aria-label={"blogs"}
                                    href={"https://blogs.100xcoding.com"}

                                    className="flex gap-4 items-center font-medium tracking-wide transition hover:text-green-500"
                                >
                                    <span><BookOpen size={23} /></span>
                                    Blogs
                                </Link>

                            </ul>
                            {!user && (
                                <div className="flex justify-between">
                                    <Button asChild className="shad-primary-btn">
                                        <Link href="/sign-up">Sign Up</Link>
                                    </Button>
                                    <Button asChild className="bg-transparent border border-green-500 text-green-500 hover:bg-green-500 hover:text-white ">
                                        <Link href="/sign-in">Sign In</Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </SheetContent>
                </Sheet>
                <div className="">
                    <Logo />
                </div>
            </div>
            <div className="flex gap-4 items-center">
                <div className="">{user && <UserMenu />}</div>
            </div>
        </div>
    )
}