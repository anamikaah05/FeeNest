import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import { getMembers } from '@/services/memberService';
import { getBranches } from '@/services/branchService';
import { getGroups } from '@/services/groupService';
import { ROUTES } from '@/constants/routes';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  GitBranch,
  Layers,
  CreditCard,
  Plus,
  ArrowRight,
} from 'lucide-react';

export default function OrgDashboard() {
  const [memberCount, setMemberCount] = useState(0);
  const [branchCount, setBranchCount] = useState(0);
  const [groupCount, setGroupCount] = useState(0);
  const [recentMembers, setRecentMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrgData = async () => {
      try {
        setLoading(true);
        const [membersRes, branchesRes, groupsRes] = await Promise.all([
          getMembers({ page: 1, page_size: 5 }),
          getBranches(),
          getGroups(),
        ]);
        setRecentMembers(membersRes.data?.items || []);
        setMemberCount(membersRes.data?.total || 0);
        setBranchCount(branchesRes.data?.length || 0);
        setGroupCount(groupsRes.data?.length || 0);
      } catch (err) {
        console.error('Error fetching org dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrgData();
  }, []);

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
      key: 'is_active',
      header: 'Status',
      render: (row) => (
        <Badge status={row.is_active ? 'active' : 'inactive'} />
      ),
    },
  ];

  return (
    <AppLayout title="Organization Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Organization Workspace
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Manage branches, staff, students, and institutional fee operations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to={ROUTES.ORG_MEMBERS_NEW}>
              <Button variant="primary" size="sm">
                <Plus className="w-4 h-4 mr-1" /> Add Member
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card className="border-l-4 border-l-primary-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Enrolled Members
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {memberCount}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <Link
              to={ROUTES.ORG_MEMBERS}
              className="mt-4 inline-flex items-center text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              View members <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </Card>

          <Card className="border-l-4 border-l-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Active Branches
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {branchCount}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <GitBranch className="w-5 h-5" />
              </div>
            </div>
            <Link
              to={ROUTES.ORG_BRANCHES}
              className="mt-4 inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Manage branches <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Groups / Batches
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {groupCount}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <Link
              to={ROUTES.ORG_GROUPS}
              className="mt-4 inline-flex items-center text-xs font-medium text-emerald-600 hover:text-emerald-700"
            >
              Manage groups <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </Card>
        </div>

        {/* Recently Added Members Table */}
        <Card
          title="Recent Member Enrolments"
          subtitle="Latest students or members enrolled in this organization"
          actions={
            <Link to={ROUTES.ORG_MEMBERS}>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          }
        >
          <Table
            columns={columns}
            data={recentMembers}
            isLoading={loading}
            emptyMessage="No members enrolled yet."
          />
        </Card>
      </div>
    </AppLayout>
  );
}
