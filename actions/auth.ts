"use server";

import { signIn as nextAuthSignIn } from "@/auth";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/clientPromise";

export async function signInWithCredentials(email: string, password: string) {
  try {
    const result = await nextAuthSignIn("credentials", {
      email: email.toLowerCase(),
      password,
      redirect: false,
    });
    return result;
  } catch (error) {
    throw error;
  }
}

export async function signInWithGitHub() {
  await nextAuthSignIn("github", { redirectTo: "/dashboard" });
}

export async function registerUser(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = (formData.get("email") as string).toLowerCase();
    const password = formData.get("password") as string;

    if (!name || !email || !password) {
      return { error: "Missing required fields" };
    }

    const client = await clientPromise;
    const db = client.db();

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email });
    if (existingUser) {
      return { error: "User with this email already exists" };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine role (First user is Super Admin)
    const userCount = await db.collection("users").countDocuments();
    const role = userCount === 0 ? "super-admin" : "user";

    // Create new user
    await db.collection("users").insertOne({
      name,
      email,
      password: hashedPassword,
      role: role,
      emailVerified: null,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "An error occurred during registration" };
  }
}
