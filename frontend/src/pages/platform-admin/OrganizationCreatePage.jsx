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
import { createOrganization } from '@/services/organizationService';
import { ROUTES } from '@/constants/routes';
import { Building2, UserCheck, ArrowLeft } from 'lucide-react';

const orgSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  type: z.enum(['school', 'college', 'academy', 'training_institute', 'other']),
  email: z.string().email('Valid organization email is required'),
  phone: z.string().optional(),
  address: z.string().optional(),
  admin_full_name: z.string().min(2, 'Admin full name is required'),
  admin_email: z.string().email('Valid admin email is required'),
  admin_password: z.string().min(6, 'Admin password must be at least 6 characters'),
});

export default function OrganizationCreatePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orgSchema),
    defaultValues: {
      type: 'school',
    },
  });

  const onSubmit = async (data) => {
    setErrorMsg('');
    setLoading(true);
    try {
      await createOrganization(data);
      navigate(ROUTES.PLATFORM_ORGS);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.detail || 'Failed to create organization. Please verify fields.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Onboard Organization">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation Breadcrumb / Back */}
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.PLATFORM_ORGS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Organizations
          </Link>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold text-gray-900">
            Onboard New Organization
          </h1>
          <p className="text-xs text-gray-500">
            Registers a new tenant organization and its dedicated Organization Administrator.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Section 1: Organization Details */}
          <Card
            title="1. Organization Details"
            subtitle="Public institutional profile and contact metadata"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Organization Name"
                  placeholder="e.g. Greenwood Academy of Science"
                  required
                  error={errors.name?.message}
                  {...register('name')}
                />
              </div>

              <div>
                <Select
                  label="Organization Type"
                  options={[
                    { value: 'school', label: 'School' },
                    { value: 'college', label: 'College / University' },
                    { value: 'academy', label: 'Academy' },
                    { value: 'training_institute', label: 'Training Institute' },
                    { value: 'other', label: 'Other Organization' },
                  ]}
                  error={errors.type?.message}
                  {...register('type')}
                />
              </div>

              <div>
                <Input
                  label="Official Institutional Email"
                  type="email"
                  placeholder="info@greenwood.edu"
                  required
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <div>
                <Input
                  label="Contact Phone"
                  placeholder="+1 (555) 000-0000"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Physical Address"
                  placeholder="123 Campus Boulevard, Suite 400"
                  error={errors.address?.message}
                  {...register('address')}
                />
              </div>
            </div>
          </Card>

          {/* Section 2: Org Admin Account */}
          <Card
            title="2. Organization Administrator Account"
            subtitle="Initial manager account credentials for this organization"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Admin Full Name"
                  placeholder="Dr. Eleanor Vance"
                  required
                  error={errors.admin_full_name?.message}
                  {...register('admin_full_name')}
                />
              </div>

              <div>
                <Input
                  label="Admin Login Email"
                  type="email"
                  placeholder="admin@greenwood.edu"
                  required
                  error={errors.admin_email?.message}
                  {...register('admin_email')}
                />
              </div>

              <div>
                <Input
                  label="Initial Password"
                  type="password"
                  placeholder="••••••••"
                  required
                  error={errors.admin_password?.message}
                  {...register('admin_password')}
                />
              </div>
            </div>
          </Card>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link to={ROUTES.PLATFORM_ORGS}>
              <Button variant="secondary" type="button">
                Cancel
              </Button>
            </Link>
            <Button variant="primary" type="submit" loading={loading}>
              Create Organization
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
