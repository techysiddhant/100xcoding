/**
 * The waitlist was replaced by sign-up with admin approval. Old confirmation emails link to
 * /waitlist/confirm?token=…; send them to /sign-up without the query, so the old token isn't
 * carried into the sign-up page's URL (and from there into analytics). A next.config
 * redirect can't do this: it always passes the query through.
 */
function toSignUp() {
  return new Response(null, { status: 308, headers: { Location: "/sign-up" } });
}

export const GET = toSignUp;
export const HEAD = toSignUp;
