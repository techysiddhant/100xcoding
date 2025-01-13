import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const createSnippet = mutation({
  args: {
    title: v.string(),
    language: v.string(),
    code: v.string(),
  },
  handler: async (ctx, args) => {
    const authHeader = ctx.request.headers.get("Authorization");
    const snippetId = await ctx.db.insert("snippets", {
      userId: "user.id",
      username: "user.username",
      title: args.title,
      language: args.language,
      code: args.code,
    });

    return snippetId;
  },
});
