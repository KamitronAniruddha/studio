'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useEffect, useState } from 'react';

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { NeetProgressLogo } from '@/components/icons';
import { useAuth, useUser, useFirestore, initiateEmailSignUp, setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { Loader2 } from 'lucide-react';
import { doc } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(1, { message: 'Name is required.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
});

export default function SignupForm() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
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
    initiateEmailSignUp(auth, values.email, values.password)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log('--- USER CREATED ---');
        console.log('A new user was successfully created in Firebase Authentication.');
        console.log('User UID:', user.uid);
        console.log('User Email:', user.email);
        console.log('--------------------');
        
        toast({
          title: 'Creating account...',
          description: 'You will be redirected shortly.',
        });
        // Create user document in Firestore after successful sign-up
        if (user && firestore) {
          const userDocRef = doc(firestore, 'users', user.uid);
          const newUserProfile = {
            id: user.uid,
            name: values.name,
            email: user.email,
            classLevel: '12', // Default value
            targetYear: new Date().getFullYear() + 1, // Default value
            dailyStudyGoal: '2 hours', // Default value
          };
          setDocumentNonBlocking(userDocRef, newUserProfile, { merge: false });
        }
      })
      .catch((error: FirebaseError) => {
        let description = 'An unexpected error occurred. Please try again.';
        if (error.code === 'auth/email-already-in-use') {
          description =
            'This email is already in use. Please log in or use a different email.';
        }
        toast({
          variant: 'destructive',
          title: 'Sign-up Failed',
          description,
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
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
            <CardTitle className="text-3xl font-bold tracking-tight">Create an Account</CardTitle>
            <CardDescription>Start your journey to NEET success today.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Name" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                  Sign Up
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center text-sm">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                Log in
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>
    </main>
  );
}
