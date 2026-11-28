import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { createUser } from '@/services/userService';
import { ROUTES } from '@/constants/routes';
import { ArrowLeft } from 'lucide-react';

const userSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid work email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['org_admin', 'finance_staff', 'staff']),
});

export default function UserCreatePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: 'staff',
    },
  });

  const onSubmit = async (data) => {
    setErrorMsg('');
    setLoading(true);
    try {
      await createUser(data);
      navigate(ROUTES.ORG_USERS);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create user account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Add Staff User">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.ORG_USERS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Staff Users
          </Link>
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-900">Add Staff User</h1>
          <p className="text-xs text-gray-500 mt-1">
            Create internal credentials for your organization staff.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 text-red-600 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="e.g. Marcus Vance"
              required
              error={errors.full_name?.message}
              {...register('full_name')}
            />

            <Input
              label="Login Email"
              type="email"
              placeholder="marcus@organization.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Initial Password"
              type="password"
              placeholder="••••••••"
              required
              error={errors.password?.message}
              {...register('password')}
            />

            <Select
              label="Staff Role"
              options={[
                { value: 'staff', label: 'Staff / Coordinator (Fee Follow-up)' },
                { value: 'finance_staff', label: 'Finance Staff (Payment Verification)' },
                { value: 'org_admin', label: 'Organization Administrator (Full Access)' },
              ]}
              error={errors.role?.message}
              {...register('role')}
            />

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <Link to={ROUTES.ORG_USERS}>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <Button variant="primary" type="submit" loading={loading}>
                Create User
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
}
