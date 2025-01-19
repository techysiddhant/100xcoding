"use server";

import db from "@/db";
import { snippet } from "@/db/schema";
import { getSession } from "@/lib/get-session";
import { redirect } from "next/navigation";

export async function addSnippet({
  language,
  code,
  title,
}: {
  language: string;
  code: string;
  title: string;
}) {
  const session = await getSession();
  if (!session || !session?.user) {
    redirect("/sign-in?msg=sign-in required&callbackUrl=/compiler");
  }
  if (!language || !code || !title) {
    return {
      error: "Language, code, title all are required",
      status: false,
    };
  }
  const user = session.user;

  try {
    await db.insert(snippet).values({
      title: title,
      username: user?.username ?? user.name,
      userId: user.id,
      language: language,
      code: code,
    });
    return {
      status: true,
    };
  } catch (error) {
    return {
      error,
      status: false,
    };
  }
}
