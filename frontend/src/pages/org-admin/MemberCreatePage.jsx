import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { createMember } from '@/services/memberService';
import { getBranches } from '@/services/branchService';
import { ROUTES } from '@/constants/routes';
import { ArrowLeft } from 'lucide-react';

const memberSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  roll_number: z.string().optional(),
  date_of_birth: z.string().optional(),
  branch_id: z.string().optional(),
  address: z.string().optional(),
});

export default function MemberCreatePage() {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberSchema),
  });

  useEffect(() => {
    const loadBranches = async () => {
      try {
        const res = await getBranches();
        setBranches(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadBranches();
  }, []);

  const onSubmit = async (data) => {
    setErrorMsg('');
    setLoading(true);

    const payload = {
      ...data,
      email: data.email || null,
      phone: data.phone || null,
      roll_number: data.roll_number || null,
      date_of_birth: data.date_of_birth || null,
      branch_id: data.branch_id || null,
      address: data.address || null,
    };

    try {
      await createMember(payload);
      navigate(ROUTES.ORG_MEMBERS);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to enrol member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Enrol Member">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.ORG_MEMBERS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Members
          </Link>
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-900">Enrol New Member</h1>
          <p className="text-xs text-gray-500 mt-1">
            Register a student or member to assign fee schedules and track obligations.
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
              placeholder="e.g. Maya Lin"
              required
              error={errors.full_name?.message}
              {...register('full_name')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Student Roll No / ID"
                placeholder="e.g. STU-2024-001"
                error={errors.roll_number?.message}
                {...register('roll_number')}
              />

              <Select
                label="Assigned Branch / Campus"
                options={[
                  { value: '', label: 'Select Branch (Optional)' },
                  ...branches.map((b) => ({ value: b.id, label: b.name })),
                ]}
                error={errors.branch_id?.message}
                {...register('branch_id')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email"
                type="email"
                placeholder="maya@example.com"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Phone Number"
                placeholder="+1 555 123 4567"
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date of Birth"
                type="date"
                error={errors.date_of_birth?.message}
                {...register('date_of_birth')}
              />

              <Input
                label="Address"
                placeholder="Residential Address"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <Link to={ROUTES.ORG_MEMBERS}>
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <Button variant="primary" type="submit" loading={loading}>
                Enrol Member
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
}
