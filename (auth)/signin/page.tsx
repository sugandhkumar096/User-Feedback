'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { signIn } from 'next-auth/react';
import './signin.css';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/app/components/ui/form';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/app/components/ui/use-toast';
import { signInSchema } from '@/app/schemas/signIn';

export default function SignInForm() {
  const router = useRouter();

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const { toast } = useToast();
  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    const result = await signIn('credentials', {
      redirect: false,
      identifier: data.identifier,
      password: data.password,
    });

    if (result?.error) {
      if (result.error === 'CredentialsSignin') {
        toast({
          title: 'Login Failed',
          description: 'Incorrect username or password',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        });
      }
    }

    if (!result?.error) {
      router.replace('/dashboard');
      return;
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-box">
        {/* Icon + Title */}
        <div className="signin-header">
          <div className="signin-icon">
            <span className="text-2xl">🔐</span>
          </div>
          <h1 className="signin-title">
            Welcome Back
          </h1>
          <p className="signin-subtitle">
            Sign in to continue your secret conversations
          </p>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="signin-form">
            <FormField
              name="identifier"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <label>Email / Username</label>
                  <Input {...field} className="signin-input" />
                  <FormMessage className="form-message" />
                </FormItem>
              )}
            />

            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <label>Password</label>
                  <Input type="password" {...field} className="signin-input" />
                  <FormMessage className="form-message" />
                </FormItem>
              )}
            />
            <Button type="submit" className="signin-button">
              🚀 Sign In
            </Button>
          </form>
        </Form>

        {/* Footer text */}
        <div className="signin-footer">
          <p>
            Not a member yet?{' '}
            <Link href="/signup" className="signup-link" style={{color: "#5cb8f1ff", fontWeight: "bold",fontSize: "20px"}}>
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>

  );
}
