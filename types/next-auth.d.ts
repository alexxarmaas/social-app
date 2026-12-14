
import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: string;
            username: string;
        } & DefaultSession["user"];
    }

    interface User extends DefaultUser {
        sessionVersion: number;
        role: string;
        username: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        role: string;
        id: string;
        username: string;
        sessionVersion?: number;
    }
}
