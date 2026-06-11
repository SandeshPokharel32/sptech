'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { AuthResponse } from '@gadgethub/shared';
import { loginSchema, registerSchema } from '@gadgethub/shared';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/hooks/use-cart';
import { api, ApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

type Mode = 'login' | 'register';

interface FormValues {
  name?: string;
  email: string;
  password: string;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const setAuth = useAuthStore((s) => s.setAuth);
  const { mergeAfterLogin } = useCart();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = mode === 'login' ? loginSchema : registerSchema;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<FormValues>({ resolver: zodResolver(schema as any) });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await api<AuthResponse>(`/auth/${mode}`, { method: 'POST', body: values });
      setAuth(res.user, res.accessToken);
      try {
        await mergeAfterLogin();
      } catch {
        // cart merge is best-effort
      }
      router.push(next && next.startsWith('/') ? next : '/');
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <h1 className="font-display text-2xl font-bold">
        {mode === 'login' ? 'Welcome back' : 'Create your account'}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {mode === 'login' ? 'Log in to your GadgetHub account.' : 'Join GadgetHub in seconds.'}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        {mode === 'register' && (
          <Field label="Full name" error={errors.name?.message}>
            <Input placeholder="Your name" autoComplete="name" {...register('name')} />
          </Field>
        )}
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" placeholder="you@example.com" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input
            type="password"
            placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            {...register('password')}
          />
        </Field>

        {serverError && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {serverError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {mode === 'login' ? (
          <>
            New to GadgetHub?{' '}
            <Link href="/register" className="font-medium text-accent hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-accent hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </main>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
