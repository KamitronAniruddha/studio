'use server';

import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db';
import { JWT_SECRET } from '@/lib/secrets';

interface JwtPayload {
  userId: string;
}

// Generate a random code like "A1B-2C3"
function generateRandomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${code.slice(0, 3)}-${code.slice(3, 6)}`;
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

    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    const userId = decoded.userId;

    const user = await db.user.findUnique({ where: { id: userId } });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const loginCode = generateRandomCode();
    // Code expires in 5 minutes
    const loginCodeExpires = new Date(Date.now() + 5 * 60 * 1000); 

    await db.user.update({
        where: { id: userId },
        data: { loginCode, loginCodeExpires }
    });

    return NextResponse.json({ code: loginCode, expires: loginCodeExpires.toISOString() });

  } catch (error: any) {
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ error: `Unauthorized: ${error.message}` }, { status: 401 });
    }
    console.error('Generate Code API Error:', error);
    return NextResponse.json({ error: 'An internal server error occurred: ' + error.message }, { status: 500 });
  }
}
