import { NextAuthOptions } from "next-auth";
import { decode } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { requestIdentifier, checkRateLimit } from "@/app/lib/rate-limit";
import { persistentRateLimit } from "@/app/lib/community-security";

const secret = process.env.NEXTAUTH_SECRET;

if (!secret || secret.length < 32) {
    throw new Error("NEXTAUTH_SECRET debe contener al menos 32 caracteres.");
}

export const authOptions: NextAuthOptions = {
    secret,
    jwt: {
        async decode(params) {
            const token = await decode(params);
            if (!token || typeof token.id !== "string") return null;
            const account = await prisma.user.findUnique({
                where: { id: token.id },
                select: { role: true, username: true, sessionVersion: true },
            });
            // Existing cookies predate versioning and are valid only until the first reset.
            if (!account || (token.sessionVersion ?? 0) !== account.sessionVersion) return null;
            return { ...token, role: account.role, username: account.username };
        },
    },
    providers: [
        CredentialsProvider({
            name: "Credenciales",
            credentials: {
                email: { label: "Correo electronico", type: "email" },
                password: { label: "Clave", type: "password" },
            },
            async authorize(credentials) {
                const requestHeaders = await headers();
                const loginBucket = "login:" + requestIdentifier(requestHeaders);
                const rateLimit = process.env.COMMUNITY_SECURITY_V2_ENABLED === "true"
                    ? await persistentRateLimit(loginBucket, 12, 15 * 60)
                    : checkRateLimit(loginBucket, 8, 15 * 60 * 1000);
                if (!rateLimit.allowed) {
                    throw new Error("Credenciales invalidas");
                }

                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Credenciales invalidas");
                }

                const email = credentials.email.trim().toLowerCase();
                const user = await prisma.user.findUnique({
                    where: { email },
                    select: { id: true, email: true, username: true, name: true, avatar: true, role: true, sessionVersion: true, password: true },
                });

                if (!user || !user.password) {
                    await bcrypt.compare(credentials.password, "$2b$12$8fKpR5f3iIxZaMmpRQ0kSeQkAEaVScOJRAV7xF6T3aVYtb0cPx6je");
                    throw new Error("Credenciales invalidas");
                }

                // Account verification gates are only enabled after the additive Prisma migration.

                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    throw new Error("Credenciales invalidas");
                }
                if (process.env.COMMUNITY_ACCOUNT_VERIFICATION_ENABLED === "true") {
                    const verification = await prisma.user.findUnique({
                        where: { id: user.id },
                        select: { verificationRequired: true, emailVerifiedAt: true },
                    });
                    if (verification?.verificationRequired && !verification.emailVerifiedAt) {
                        throw new Error("Credenciales invalidas");
                    }
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name || user.username,
                    username: user.username,
                    image: user.avatar,
                    role: user.role,
                    sessionVersion: user.sessionVersion,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
                token.username = user.username;
                token.sessionVersion = user.sessionVersion;
            }
            return token;
        },
        async session({ session, token }) {
            if (session?.user) {
                session.user.role = token.role;
                session.user.id = token.id;
                session.user.username = token.username;
            }
            return session;
        },
    },
    pages: {
        signIn: "/acceso-interno-tramassso",
    },
    session: {
        strategy: "jwt",
        maxAge: 8 * 60 * 60,
    },
};
