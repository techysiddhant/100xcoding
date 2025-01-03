"use client";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const {
    data: session,
    isPending, //loading state
    error //error object 
  } = authClient.useSession();
  console.log(session);
  return (
    <div>
      hello welcome
    </div>
  );
}
