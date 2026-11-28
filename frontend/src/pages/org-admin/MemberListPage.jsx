import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import SearchInput from '@/components/ui/SearchInput';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import { getMembers, updateMemberStatus } from '@/services/memberService';
import { getBranches } from '@/services/branchService';
import { ROUTES, buildRoute } from '@/constants/routes';
import { Link } from 'react-router-dom';
import { Plus, Eye, Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function MemberListPage() {
  const [members, setMembers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await getMembers({
        search: search || undefined,
        branch_id: branchFilter || undefined,
        is_active: statusFilter === '' ? undefined : statusFilter === 'active',
        page,
        page_size: pageSize,
      });
      setMembers(res.data?.items || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      console.error('Failed to load members', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadBranches = async () => {
      try {
        const res = await getBranches();
        setBranches(res.data || []);
      } catch (e) {
        console.error(e);
      }
    };
    loadBranches();
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [search, branchFilter, statusFilter, page]);

  const toggleStatus = async (member) => {
    try {
      await updateMemberStatus(member.id, !member.is_active);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update member status');
    }
  };

  const columns = [
    {
      key: 'full_name',
      header: 'Member / Student',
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
      header: 'Phone',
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
      header: 'Enrolled',
      render: (row) => formatDate(row.created_at),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link to={buildRoute(ROUTES.ORG_MEMBER_DETAIL, row.id)}>
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4 mr-1" /> View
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
    <AppLayout title="Members / Students">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Enrolled Members</h1>
            <p className="text-xs text-gray-500 mt-1">
              View and manage students, candidates, or members liable for fees.
            </p>
          </div>
          <Link to={ROUTES.ORG_MEMBERS_NEW}>
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-1.5" /> Enrol Member
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="!p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SearchInput
              placeholder="Search by name, roll no, or email..."
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
            />
            <Select
              value={branchFilter}
              onChange={(e) => {
                setBranchFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Branches' },
                ...branches.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </Card>

        {/* Table & Pagination */}
        <div className="space-y-4">
          <Table
            columns={columns}
            data={members}
            isLoading={loading}
            emptyMessage="No members found matching filters."
          />
          <Pagination
            currentPage={page}
            totalPages={Math.ceil(total / pageSize) || 1}
            totalItems={total}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>
    </AppLayout>
  );
}
