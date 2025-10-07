'use client';

import { ApiResponse } from '@/app/types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import './signup.css'

import { Button } from '@/app/components/ui/button';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/app/components/ui/form';
import { Input } from '@/app/components/ui/input';
import { useToast } from '@/app/components/ui/use-toast';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signUpSchema } from '@/app/schemas/signUpSchema';

export default function SignUpForm() {
  const [username, setUsername] = useState('');
  const [usernameMessage, setUsernameMessage] = useState('');
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fix: define useDebounce hook inline since it's missing
  function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  }

  const debouncedUsername = useDebounce(username, 300);

  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    const checkUsernameUnique = async () => {
      if (debouncedUsername) {
        setIsCheckingUsername(true);
        setUsernameMessage(''); // Reset message
        try {
          const response = await axios.get<ApiResponse>(
            `./api/check-username-unique?username=${debouncedUsername}`        //fix this
          );
          setUsernameMessage(response.data.message);
        } catch (error) {
          const axiosError = error as AxiosError<ApiResponse>;
          setUsernameMessage(
            axiosError.response?.data.message ?? 'Error checking username'
          );
        } finally {
          setIsCheckingUsername(false);
        }
      }
    };
    checkUsernameUnique();
  }, [debouncedUsername]);

  const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post<ApiResponse>('./api/sign-up', data);      //fix this

      toast({
        title: 'Success',
        description: response.data.message,
      });

      router.replace(`/verify/${username}`);

      setIsSubmitting(false);
    } catch (error) {
      console.error('Error during sign-up:', error);

      const axiosError = error as AxiosError<ApiResponse>;
      // Default error message
      const errorMessage =
        axiosError.response?.data.message ||
        'There was a problem with your sign-up. Please try again.';

      toast({
        title: 'Sign Up Failed',
        description: errorMessage,
        variant: 'destructive',
      });

      setIsSubmitting(false);
    }
  };

  return (
    <div className="custom-signup-container">
  <div className="signup-box">
    <div className="signup-header">
      <div className="icon-circle">
        <span className="icon">🌟</span>
      </div>
      <h1 className="signup-title">Join True Feedback</h1>
      <p className="signup-subtitle">Sign up to start your anonymous adventure</p>
    </div>

    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="signup-form">
        
        <FormField
          name="username"
          control={form.control}
          render={({ field }) => (
            <FormItem className="form-item">
              <FormLabel>Username</FormLabel>
              <Input
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  setUsername(e.target.value);
                }}
                className="form-input"
              />
              {isCheckingUsername && <Loader2 className="loader" />}
              {!isCheckingUsername && usernameMessage && (
                <p className={`username-message ${usernameMessage === 'Username is unique' ? 'success' : 'error'}`}>
                  {usernameMessage}
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="email"
          control={form.control}
          render={({ field }) => (
            <FormItem className="form-item">
              <FormLabel>Email</FormLabel>
              <Input {...field} name="email" className="form-input" />
              <p className="input-note">We will send you a verification code</p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="password"
          control={form.control}
          render={({ field }) => (
            <FormItem className="form-item">
              <FormLabel>Password</FormLabel>
              <Input type="password" {...field} name="password" className="form-input" />
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="submit-button" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="loader" />
              Creating Account...
            </>
          ) : (
            <>🚀 Sign Up</>
          )}
        </Button>
      </form>
    </Form>

    <div className="signup-footer">
      <p>
        Already a member?{' '}
        <Link href="/signin" className="signin-link">Sign In</Link>
      </p>
    </div>
  </div>
</div>

  );
}

