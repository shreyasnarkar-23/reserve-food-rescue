import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma/client";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter both email and password");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: {
            donorProfile: true,
            receiverProfile: true,
            riderProfile: true,
          },
        });

        if (!user) {
          throw new Error("No user found with this email");
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) {
          throw new Error("Incorrect password");
        }

        // Return user payload with role and profile associations
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          donorProfileId: user.donorProfile?.id,
          receiverProfileId: user.receiverProfile?.id,
          riderProfileId: user.riderProfile?.id,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.donorProfileId = (user as any).donorProfileId;
        token.receiverProfileId = (user as any).receiverProfileId;
        token.riderProfileId = (user as any).riderProfileId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).donorProfileId = token.donorProfileId;
        (session.user as any).receiverProfileId = token.receiverProfileId;
        (session.user as any).riderProfileId = token.riderProfileId;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "reserve-super-secret-production-key-32chars",
};
