import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "./lib/clientPromise";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing credentials");
        }

        const email = (credentials.email as string).toLowerCase();

        const client = await clientPromise;
        const db = client.db();

        const user = await db.collection("users").findOne({ email });

if (!user) {
          throw new Error("Invalid email or password");
        }

        if (!user.password) {
          throw new Error("This account was created with GitHub. Please sign in with GitHub.");
        }

        const isValidPassword = await bcrypt.compare(
          credentials.password as string, 
          user.password
        );

        console.log("Password is valid:", isValidPassword);

        if (!isValidPassword) {
          throw new Error("Invalid email or password");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role || "user",
        };
      }
    })
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role || "user";
        return token;
      }

      if (token.email) {
        try {
          const client = await clientPromise;
          const db = client.db();
          const currentUser = await db
            .collection("users")
            .findOne({ email: token.email.toLowerCase() }, { projection: { role: 1 } });

          token.role = currentUser?.role || token.role || "user";
        } catch (error) {
          console.error("Failed to refresh user role:", error);
          token.role = token.role || "user";
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role || "user";
      }
      return session;
    },
  },
});
