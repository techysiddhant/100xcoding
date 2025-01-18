"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient, useSession } from "@/lib/auth-client";
import Link from "next/link";
import { FaUser } from "react-icons/fa6";
import { Button } from "./ui/button";
import { getImageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";

export const UserMenu = () => {
    const {
        data: session,
    } = authClient.useSession();
    const user = session?.user;
    console.log(user);
    const router = useRouter();
    async function handleSignOut() {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push('/sign-in')
                }
            }
        });
    }
    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
                <Avatar className="w-14 h-14 rounded-full">
                    <AvatarImage
                        src={user?.image ? getImageUrl(user?.image) : `https://avatar.vercel.sh/${user?.name}.svg?text=${user?.name.slice(0, 1).toUpperCase()}`}
                        alt="profile-picture"
                        className="size-14"
                    />
                    <AvatarFallback className="bg-green-600 text-green-500 uppercase text-xl font-semibold">
                        {user?.name ? user?.name?.slice(0, 1) : "C"}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-44 md:w-52 border-none bg-dark-400 text-white">
                <DropdownMenuGroup>
                    <DropdownMenuItem className="hover:bg-green-500">
                        <Link
                            area-label="profile"
                            href={`/${session?.user?.username}`}
                            className="flex gap-3 items-center "
                        >
                            <FaUser size={21} />
                            <div className="text-base">
                                <p className="">Profile</p>
                                <p className="text-xs">{user?.email}</p>
                            </div>
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                {/* {user?.role === "creator" && (
                    <>
                        <DropdownMenuSeparator className="bg-green-500 " />
                        <DropdownMenuGroup>
                            <DropdownMenuItem asChild className="">
                                <Button asChild className="cursor-pointer">
                                    <Link href={"/portal/challenges"}>Portal</Link>
                                </Button>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </>
                )} */}
                <DropdownMenuSeparator className="bg-green-500 " />
                <DropdownMenuGroup>
                    <DropdownMenuItem className="cursor-pointer hover:text-green-400 hover:bg-transparent text-lg">
                        <Link href="/settings">
                            Settings
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-green-500 " />
                    <DropdownMenuItem asChild className="cursor-pointer bg-transparent  hover:bg-red-900 text-lg">
                        <Button onClick={handleSignOut} className="w-full" size={"sm"}>
                            Sign Out
                        </Button>
                    </DropdownMenuItem>
                </DropdownMenuGroup>

            </DropdownMenuContent>
        </DropdownMenu>
    )
}