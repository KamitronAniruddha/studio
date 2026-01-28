
import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing name, email, or password." }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: { name, email, password: hashed },
    });

    return NextResponse.json({ success: true });
    
  } catch (error: any) {
    // Handle JSON parsing errors specifically
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    
    // Handle Prisma unique constraint violation (e.g., email already exists)
    if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
      return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
    }

    // Log the unexpected error on the server for debugging
    console.error("Signup API Error:", error);

    // Return a generic server error response
    return NextResponse.json({ error: "Could not create user due to an internal error." }, { status: 500 });
  }
}
