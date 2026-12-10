import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      name?: string | null;
      email?: string | null;
    };
  }
  interface User {
    role?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  // Required behind a reverse proxy (Cloudflare Tunnel, nginx, etc.) — otherwise
  // Auth.js rejects the forwarded Host header and login breaks in production.
  trustHost: true,
  pages: {
    signIn: "/log-masuk",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        // Registration stores emails trimmed and lowercased, so normalise the same way here.
        const email = (credentials?.email as string | undefined)?.trim().toLowerCase();
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { emel: email } });
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        if (user.role === "ADMIN") {
          await writeAudit(prisma, {
            actor: { id: user.id, email: user.emel },
            action: "ADMIN_LOGIN",
            entityType: "User",
            entityId: user.id,
          });
        }

        return { id: user.id, name: user.namaPenuh, email: user.emel, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      // Lets the client push a fresh name into the JWT right after a profile edit,
      // instead of waiting for the next login.
      if (trigger === "update" && session?.name) token.name = session.name;
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string | undefined) ?? "CUSTOMER";
      }
      return session;
    },
  },
});
