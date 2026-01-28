import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();
  const hashed = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: { name, email, password: hashed },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    // Handle potential database errors, like unique constraint violation on email
    if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
      return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not create user." }, { status: 500 });
  }
}
