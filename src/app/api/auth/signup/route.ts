
import { db } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing name, email, or password." }, { status: 400 });
    }
    
    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await db.user.create({
      data: { name, email, password: hashed },
    });

    const token = signToken(newUser.id);

    return NextResponse.json({ success: true, token });
    
  } catch (error: any) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    console.error("Signup API Error:", error);
    return NextResponse.json({ error: "Could not create user due to an internal error." }, { status: 500 });
  }
}
