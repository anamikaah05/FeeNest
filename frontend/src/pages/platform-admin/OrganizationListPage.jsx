import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import SearchInput from '@/components/ui/SearchInput';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { getOrganizations, updateOrganizationStatus } from '@/services/organizationService';
import { ROUTES, buildRoute } from '@/constants/routes';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Eye, Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function OrganizationListPage() {
  const navigate = useNavigate();
  const [orgs, setOrgs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Confirmation state for status change
  const [statusDialog, setStatusDialog] = useState({
    isOpen: false,
    org: null,
    nextStatus: '',
  });

  const fetchOrgs = async () => {
    try {
      setLoading(true);
      const res = await getOrganizations({
        search: search || undefined,
        status: statusFilter || undefined,
        page,
        page_size: pageSize,
      });
      setOrgs(res.data?.items || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      console.error('Failed to load organizations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, [search, statusFilter, page]);

  const handleStatusChange = async () => {
    const { org, nextStatus } = statusDialog;
    if (!org) return;

    try {
      await updateOrganizationStatus(org.id, nextStatus);
      setStatusDialog({ isOpen: false, org: null, nextStatus: '' });
      fetchOrgs();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update organization status');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Organization',
      render: (row) => (
        <div>
          <p className="font-semibold text-gray-900">{row.name}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => (
        <span className="capitalize text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md">
          {row.type?.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge status={row.status} />,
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
          <Link to={buildRoute(ROUTES.PLATFORM_ORG_DETAIL, row.id)}>
            <Button variant="ghost" size="sm" title="View details">
              <Eye className="w-4 h-4 mr-1" /> View
            </Button>
          </Link>
          {row.status === 'active' ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() =>
                setStatusDialog({
                  isOpen: true,
                  org: row,
                  nextStatus: 'suspended',
                })
              }
            >
              <Ban className="w-4 h-4 mr-1" /> Suspend
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={() =>
                setStatusDialog({
                  isOpen: true,
                  org: row,
                  nextStatus: 'active',
                })
              }
            >
              <CheckCircle className="w-4 h-4 mr-1" /> Activate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout title="Organizations">
      <div className="space-y-6">
        {/* Header Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Organizations</h1>
            <p className="text-xs text-gray-500 mt-1">
              Manage platform client institutions and tenant workspaces.
            </p>
          </div>
          <Link to={ROUTES.PLATFORM_ORGS_NEW}>
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-1.5" /> Onboard Organization
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="!p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <SearchInput
                placeholder="Search organizations by name or email..."
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'suspended', label: 'Suspended' },
                  { value: 'pending', label: 'Pending' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Table & Pagination */}
        <div className="space-y-4">
          <Table
            columns={columns}
            data={orgs}
            isLoading={loading}
            emptyMessage="No organizations found matching criteria."
          />
          <Pagination
            currentPage={page}
            totalPages={Math.ceil(total / pageSize) || 1}
            totalItems={total}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>

        {/* Status Confirmation Dialog */}
        <ConfirmDialog
          isOpen={statusDialog.isOpen}
          onClose={() =>
            setStatusDialog({ isOpen: false, org: null, nextStatus: '' })
          }
          onConfirm={handleStatusChange}
          title={
            statusDialog.nextStatus === 'suspended'
              ? 'Suspend Organization?'
              : 'Activate Organization?'
          }
          message={`Are you sure you want to mark "${statusDialog.org?.name}" as ${statusDialog.nextStatus}?`}
          confirmLabel={
            statusDialog.nextStatus === 'suspended' ? 'Suspend' : 'Activate'
          }
          variant={statusDialog.nextStatus === 'suspended' ? 'danger' : 'primary'}
        />
      </div>
    </AppLayout>
  );
}
