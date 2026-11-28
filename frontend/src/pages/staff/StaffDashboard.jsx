import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import { getMembers } from '@/services/memberService';
import { ClipboardList, Users, CheckCircle2 } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function StaffDashboard() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStaffMembers = async () => {
      try {
        setLoading(true);
        const res = await getMembers({ page: 1, page_size: 10 });
        setMembers(res.data?.items || []);
      } catch (err) {
        console.error('Failed to load members for staff', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStaffMembers();
  }, []);

  const columns = [
    {
      key: 'full_name',
      header: 'Assigned Member',
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">{row.full_name}</p>
          <p className="text-xs text-gray-400">{row.email || 'No email'}</p>
        </div>
      ),
    },
    {
      key: 'roll_number',
      header: 'Roll / ID',
      render: (row) => row.roll_number || '—',
    },
    {
      key: 'phone',
      header: 'Contact',
      render: (row) => row.phone || '—',
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (row) => (
        <Badge status={row.is_active ? 'active' : 'inactive'} />
      ),
    },
    {
      key: 'created_at',
      header: 'Enrolled On',
      render: (row) => formatDate(row.created_at),
    },
  ];

  return (
    <AppLayout title="Staff / Coordinator Workspace">
      <div className="space-y-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Student Follow-Up & Tasks
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Track student enrolments, coordinate fee schedules, and manage assigned collection tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Card className="border-l-4 border-l-primary-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Students In Organization
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {members.length}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending Follow-Ups
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">0</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </Card>
        </div>

        <Card
          title="Student Records"
          subtitle="Directory of members to assist with fee communications"
        >
          <Table
            columns={columns}
            data={members}
            isLoading={loading}
            emptyMessage="No assigned members found."
          />
        </Card>
      </div>
    </AppLayout>
  );
}
