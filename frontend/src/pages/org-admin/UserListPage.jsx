import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import { getUsers, updateUserStatus } from '@/services/userService';
import { ROLE_LABELS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { Link } from 'react-router-dom';
import { Plus, Users, Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function UserListPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getUsers();
      setUsers(res.data?.items || res.data || []);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleStatus = async (user) => {
    try {
      await updateUserStatus(user.id, !user.is_active);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update user status');
    }
  };

  const columns = [
    {
      key: 'full_name',
      header: 'Staff Member',
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">{row.full_name}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
          {ROLE_LABELS[row.role] || row.role}
        </span>
      ),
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
      header: 'Created On',
      render: (row) => formatDate(row.created_at),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link to={`/org/users/${row.id}`}>
            <Button variant="ghost" size="sm">
              View
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toggleStatus(row)}
            className={
              row.is_active
                ? 'text-red-600 hover:text-red-700'
                : 'text-emerald-600 hover:text-emerald-700'
            }
          >
            {row.is_active ? (
              <>
                <Ban className="w-4 h-4 mr-1" /> Deactivate
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-1" /> Activate
              </>
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AppLayout title="Staff Users">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Staff Accounts</h1>
            <p className="text-xs text-gray-500 mt-1">
              Manage accounts for finance personnel, fee coordinators, and instructors.
            </p>
          </div>
          <Link to={ROUTES.ORG_USERS_NEW}>
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-1.5" /> Add Staff User
            </Button>
          </Link>
        </div>

        <Table
          columns={columns}
          data={users}
          isLoading={loading}
          emptyMessage="No staff users found."
        />
      </div>
    </AppLayout>
  );
}
