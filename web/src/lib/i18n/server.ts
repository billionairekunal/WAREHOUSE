import { cookies } from "next/headers";
import { lang as langParam } from "next/root-params";
import { cache } from "react";
import { LANG_COOKIE, isLang, makeT, messagesFor, type Lang } from "./index";

/**
 * Language of the page being rendered. It comes from the hidden /en, /hi or /mr folder that next.config.ts picks
 * from the visitor's cookie, never from the cookie here: reading a cookie would stop pages being saved and reused.
 */
export const getLang = cache(async (): Promise<Lang> => {
  const v = await langParam();
  return isLang(v) ? v : "en";
});

export const getT = cache(async () => {
  const lang = await getLang();
  return { lang, t: makeT(messagesFor(lang)) };
});

/** For server actions and API routes, which have no page folder: reads the cookie. */
export async function getRequestT() {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  const lang: Lang = isLang(v) ? v : "en";
  return { lang, t: makeT(messagesFor(lang)) };
}
