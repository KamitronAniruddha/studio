'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const LoginForm = dynamic(() => import('@/components/login-form'), { 
    ssr: false,
    loading: () => (
        <div className="flex min-h-screen w-full items-center justify-center bg-transparent p-4">
            <Skeleton className="h-[550px] w-full max-w-md" />
        </div>
    ),
});

export default function LoginPage() {
  return <LoginForm />;
}

async function handleLogin() {
      const res = await fetch("/api/auth/login", {
          method: "POST",
              headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email, password }),
                    });

                      const data = await res.json();

                        if (!res.ok) {
                            alert(data.error);
                                return;
                                  }

                                    localStorage.setItem("token", data.token);
                                      window.location.href = "/dashboard";
                                      }
}