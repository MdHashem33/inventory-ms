'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { authApi } from '@/lib/api/auth';
import { setClientSession } from '@/lib/auth/session';
import { Loader2 } from 'lucide-react';

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') || '/dashboard';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      const result = await authApi.login(data);
      setClientSession(result.user, result.accessToken);
      toast.success(`Welcome, ${result.user.name}!`);
      router.push(from);
      router.refresh();
    } catch (e: any) { toast.error(e.message || 'Login failed'); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">Email</label>
        <input {...register('email')} type="email" placeholder="you@example.com" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Password</label>
        <input {...register('password')} type="password" placeholder="••••••••" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2">
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />} Sign In
      </button>
      <div className="text-xs text-muted-foreground text-center space-y-1">
        <p>Admin: admin@inventory.com / Admin123!</p>
        <p>Manager: manager@inventory.com / Manager123!</p>
        <p>Staff: staff@inventory.com / Staff123!</p>
      </div>
    </form>
  );
}
