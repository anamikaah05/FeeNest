import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import AuthLayout from '@/components/layout/AuthLayout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { CheckCircle2 } from 'lucide-react';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async () => {
    setLoading(true);
    // Simulate reset request
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Enter your verified work email to receive password reset instructions"
    >
      {submitted ? (
        <div className="text-center py-4 space-y-3">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-gray-900">
            Check your inbox
          </h4>
          <p className="text-xs text-gray-500">
            If an account is associated with that email address, password recovery
            instructions have been dispatched.
          </p>
          <div className="pt-4">
            <Link to={ROUTES.LOGIN}>
              <Button variant="secondary" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Work Email"
            type="email"
            placeholder="name@organization.com"
            required
            error={errors.email?.message}
            {...register('email')}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            loading={loading}
          >
            Send Reset Instructions
          </Button>

          <div className="text-center mt-3">
            <Link
              to={ROUTES.LOGIN}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Remember your password?{' '}
              <span className="text-primary-600 font-medium">Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
