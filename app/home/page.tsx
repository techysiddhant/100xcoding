"use client";

import { useSession } from "@/lib/auth-client";

const HomePage = () => {
    const { data: session } = useSession();

    return (
        <div>HomePage

            <pre>{JSON.stringify(session?.user, null, 2)}</pre>
        </div>
    )
}

export default HomePage