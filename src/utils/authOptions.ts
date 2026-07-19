import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || "mock-google-client-id",
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "mock-google-client-secret",
    }),
    CredentialsProvider({
      name: "Mock Credentials (Local Development)",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "admin" },
        password: { label: "Password", type: "password", placeholder: "password" }
      },
      async authorize(credentials) {
        const username = credentials?.username?.trim() || "Developer";
        return {
          id: `user-${Date.now()}`,
          name: username,
          email: `${username.replace(/\s+/g, "").toLowerCase()}@local.dev`
        };
      }
    })
  ],
  secret: process.env.NEXTAUTH_SECRET || "f3b2d1c0e9a87d6c5b4a3f2e1d0c9b8a",
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    }
  }
};
