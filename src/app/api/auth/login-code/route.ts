'use server';

import { db } from "@/lib/db";
import { signToken } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { code } = await req.json();

    if (!code) {
      return NextResponse.json({ error: "Login code is required." }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { loginCode: code } });
    if (!user) {
      return NextResponse.json({ error: "Invalid login code." }, { status: 401 });
    }
    
    if (!user.loginCodeExpires || new Date(user.loginCodeExpires) < new Date()) {
        return NextResponse.json({ error: "Login code has expired." }, { status: 401 });
    }
    
    // Invalidate the code after use
    await db.user.update({ 
        where: { id: user.id }, 
        data: { loginCode: null, loginCodeExpires: null } 
    });


    const token = signToken(user.id);

    return NextResponse.json({ success: true, token });

  } catch (error: any) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    console.error("Login with Code API Error:", error);
    return NextResponse.json({ error: "An internal server error occurred." }, { status: 500 });
  }
}
