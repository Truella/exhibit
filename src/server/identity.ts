import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { authConfig, CloudError } from "./cloud";

const login = z.strictObject({ email: z.email().max(254), password: z.string().min(1).max(128) });
const signup = login.extend({ password: z.string().min(8).max(128), name: z.string().trim().min(1).max(100) });
const sessionCookies = ["__Host-amplifygen3.session_token", "__Secure-amplifygen3.session_token", "amplifygen3.session_token"];

export async function identityAction(action: string, input: unknown) {
  const { baseUrl, publishableKey } = authConfig();
  const jar = await cookies();
  const headers = new Headers({
    apikey: publishableKey, origin: new URL(baseUrl).origin, "content-type": "application/json",
  });
  if (action === "sign-out") {
    const values = sessionCookies.flatMap((name) => {
      const cookie = jar.get(name);
      return cookie ? [`${name}=${encodeURIComponent(cookie.value)}`] : [];
    });
    if (values.length) headers.set("cookie", values.join("; "));
  }
  const path = action === "sign-out" ? "sign-out" : action === "sign-in" ? "sign-in/email" : "sign-up/email";
  const payload = action === "sign-out" ? {} : action === "sign-in" ? login.parse(input) : signup.parse(input);
  const response = await fetch(`${baseUrl}/${path}`, {
    method: "POST", headers, body: JSON.stringify(payload), cache: "no-store", redirect: "error",
  });

  if (response.status === 429) throw new CloudError(429, "Too many attempts. Wait and try again.");
  if (response.status >= 500) throw new CloudError(503, "Sign-in service is temporarily unavailable.");
  if (action === "sign-out") {
    if (!response.ok && response.status !== 401) throw new CloudError(503, "Could not end the session. Try again.");
    for (const name of sessionCookies) jar.set(name, "", {
      httpOnly: true, sameSite: "lax", path: "/", secure: name.startsWith("__"), maxAge: 0,
    });
    return { status: "signed-out" };
  }
  if (!response.ok) throw new CloudError(response.status === 403 ? 403 : 400,
    action === "sign-in" ? "Sign-in failed. Verify your email and check your password." : "Could not create an account with those details.");

  for (const header of response.headers.getSetCookie()) {
    const [pair, ...attributes] = header.split(";");
    const split = pair.indexOf("=");
    const name = pair.slice(0, split).trim();
    const value = pair.slice(split + 1);
    if (!sessionCookies.includes(name) || !value) continue;
    const age = attributes.find((part) => part.trim().toLowerCase().startsWith("max-age="))?.split("=")[1];
    jar.set(name, decodeURIComponent(value), {
      httpOnly: true, sameSite: "lax", path: "/", secure: name.startsWith("__"), maxAge: age ? Number(age) : undefined,
    });
    return { status: "signed-in" };
  }
  if (action === "sign-up") return { status: "verify-email" };
  throw new CloudError(503, "Sign-in did not establish a browser session.");
}
