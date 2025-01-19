"use server";

import db from "@/db";
import { snippet } from "@/db/schema";
import { getSession } from "@/lib/get-session";
import { snippetSchema } from "@/lib/zod";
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
    };
  }
  const user = session.user;

  await db.insert(snippet).values({
    title: title,
    username: user?.username ?? user.name,
    userId: user.id,
    language: language,
    code: code,
  });
}
