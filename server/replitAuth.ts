import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => client.discovery(new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"), process.env.REPL_ID!),
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const pgStore = connectPg(session);
  return session({
    secret: process.env.SESSION_SECRET!,
    store: new pgStore({ conString: process.env.DATABASE_URL, createTableIfMissing: false, tableName: "sessions" }),
    resave: false,
    saveUninitialized: false,
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());
  const config = await getOidcConfig();
  for (const domain of process.env.REPLIT_DOMAINS!.split(",")) {
    const verify: VerifyFunction = async (tokens, verified) => verified(null, { claims: tokens.claims() });
    passport.use(new Strategy({ name: `replitauth:${domain}`, config, scope: "openid email profile offline_access", callbackURL: `https://${domain}/api/callback` }, verify));
  }
}
