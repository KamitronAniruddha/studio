'use server';

import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';
import { JWT_SECRET } from '@/lib/secrets';

interface JwtPayload {
  userId: string;
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized: Missing or invalid authorization header.' }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        return NextResponse.json({ error: 'Unauthorized: Missing token.' }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code || !/^\d{6}$/.test(code)) {
        return NextResponse.json({ error: 'Invalid code. It must be a 6-digit number.' }, { status: 400 });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const userId = decoded.userId;

    await db.user.update({
        where: { id: userId },
        data: { permanentLoginCode: code }
    });

    return NextResponse.json({ success: true, message: 'Permanent login code has been set.' });

  } catch (error: any) {
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ error: `Unauthorized: ${error.message}` }, { status: 401 });
    }
    if (error instanceof SyntaxError) {
        return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    console.error('Set Permanent Code API Error:', error);
    return NextResponse.json({ error: 'An internal server error occurred: ' + error.message }, { status: 500 });
  }
}
