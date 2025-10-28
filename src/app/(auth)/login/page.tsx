'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useMutation } from '@tanstack/react-query';
import { toast } from "sonner";
import axios from 'axios';

// 1. Import the loginUser function from your new service file
import { loginUser, LoginCredentials, LoginResponse } from '@/services/auth.service';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Type for the expected error structure
interface ApiErrorResponse {
  message: string;
  error: string;
  statusCode: number;
}


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const loginAction = useAuthStore((state) => state.login);

  // 2. The useMutation hook now directly uses the imported `loginUser` function.
  // The component doesn't need to know about Axios or the endpoint URL.
  const mutation = useMutation<LoginResponse, Error, LoginCredentials>({
    mutationFn: loginUser,
    onSuccess: (data) => {
      toast.success("Login Successful!", {
        description: `Welcome back, ${data.user.email}`,
      });

      const { access_token, user } = data;
      loginAction(user, access_token);
      
      const rolePrefix = user.role.toLowerCase().split('_')[0];
      const dashboardPath = ['owner', 'admin', 'marketer', 'surveyor'].includes(rolePrefix) ? `/${rolePrefix}` : '/owner';
      router.push(dashboardPath);
      router.refresh();
    },
    onError: (error: Error) => {
      let errorMessage = 'An unexpected error occurred.';
      if (axios.isAxiosError<ApiErrorResponse>(error) && error.response) {
        errorMessage = error.response.data.message || 'Invalid email or password.';
      } else {
        errorMessage = error.message;
      }
      toast.error("Login Failed", { description: errorMessage });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    mutation.mutate({ email, password });
  };

  return (
    // The JSX remains the same
    <div className="flex items-center justify-center min-h-screen bg-slate-100 dark:bg-slate-900">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Backoffice Login</CardTitle>
          <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email" type="email" placeholder="m@example.com" required
                value={email} onChange={(e) => setEmail(e.target.value)}
                disabled={mutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password" type="password" required
                value={password} onChange={(e) => setPassword(e.target.value)}
                disabled={mutation.isPending}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? 'Logging in...' : 'Login'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}