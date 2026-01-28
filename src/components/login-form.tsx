'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NeetProgressLogo } from '@/components/icons';
import { useAuth, useUser } from '@/firebase';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { Loader2, KeyRound } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export default function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginCode, setLoginCode] = useState('');
  const [isCodeLoading, setIsCodeLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    initiateEmailSignIn(auth, values.email, values.password)
      .then(() => {
        toast({
          title: 'Signing in...',
          description: 'You will be redirected shortly.',
        });
      })
      .catch((error: FirebaseError) => {
        let description = 'An unexpected error occurred. Please try again.';
        if (error.code === 'auth/invalid-credential') {
          description = 'Invalid email or password. Please try again.';
        }
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description,
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  function onCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loginCode.trim()) return;

    setIsCodeLoading(true);
    // This is a placeholder for the custom authentication flow.
    // A full implementation requires a backend function to create a custom token.
    setTimeout(() => {
      toast({
        variant: 'destructive',
        title: 'Feature Not Implemented',
        description: 'Login with code requires a secure backend, which is not yet available.',
      });
      setIsCodeLoading(false);
    }, 1000);
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-transparent p-4">
      <Card className="relative w-full max-w-md overflow-hidden border-primary/20 shadow-2xl shadow-primary/10">
        <div className="absolute inset-0 bg-gradient-to-br from-card to-secondary/10" />
        <div className="relative">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <NeetProgressLogo className="h-16 w-16" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">Welcome Back</CardTitle>
            <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="email" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="email">Email & Password</TabsTrigger>
                <TabsTrigger value="code">Login Code</TabsTrigger>
              </TabsList>
              <TabsContent value="email" className="pt-4">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="you@example.com" {...field} disabled={isLoading} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} disabled={isLoading} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full text-lg" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Log In
                    </Button>
                  </form>
                </Form>
              </TabsContent>
              <TabsContent value="code" className="pt-4">
                <form onSubmit={onCodeSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="login-code">Login Code</Label>
                    <Input
                      id="login-code"
                      placeholder="A1B-2C3"
                      value={loginCode}
                      onChange={(e) => setLoginCode(e.target.value)}
                      disabled={isCodeLoading}
                      className="text-center text-lg tracking-widest font-mono h-12"
                      autoComplete="off"
                    />
                  </div>
                  <Button type="submit" className="w-full text-lg" disabled={isCodeLoading || !loginCode.trim()}>
                    {isCodeLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Log In with Code
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            <div className="mt-6 text-center text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
                Sign up
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>
    </main>
  );
}
