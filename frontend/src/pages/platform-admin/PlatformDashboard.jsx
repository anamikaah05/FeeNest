import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import { getOrganizations } from '@/services/organizationService';
import { ROUTES } from '@/constants/routes';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Users, Activity, Plus } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function PlatformDashboard() {
  const [stats, setStats] = useState({
    totalOrgs: 0,
    activeOrgs: 0,
    suspendedOrgs: 0,
  });
  const [recentOrgs, setRecentOrgs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getOrganizations({ page: 1, page_size: 5 });
        const items = res.data?.items || [];
        const total = res.data?.total || items.length;
        setRecentOrgs(items);
        setStats({
          totalOrgs: total,
          activeOrgs: items.filter((o) => o.status === 'active').length,
          suspendedOrgs: items.filter((o) => o.status === 'suspended').length,
        });
      } catch (err) {
        console.error('Failed to load platform data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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
        <span className="capitalize text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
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
      header: 'Onboarded',
      render: (row) => formatDate(row.created_at),
    },
  ];

  return (
    <AppLayout title="Platform Administration">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-primary-900 to-slate-900 rounded-2xl p-6 text-white shadow-sm">
          <div>
            <h1 className="text-xl font-bold">Platform Overview</h1>
            <p className="text-sm text-slate-300 mt-1">
              Manage multi-tenant organizations, onboarding, and platform security.
            </p>
          </div>
          <Link to={ROUTES.PLATFORM_ORGS_NEW}>
            <Button variant="primary" className="bg-primary-500 hover:bg-primary-400">
              <Plus className="w-4 h-4 mr-1.5" /> Onboard Organization
            </Button>
          </Link>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card className="border-l-4 border-l-primary-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Tenants
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {stats.totalOrgs}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Active Organizations
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">
                  {stats.activeOrgs}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  System Health
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">Healthy</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Organizations Table */}
        <Card
          title="Recently Onboarded Organizations"
          subtitle="Showing the latest organizations created in FeeNest"
          actions={
            <Link to={ROUTES.PLATFORM_ORGS}>
              <Button variant="ghost" size="sm">
                View All Orgs
              </Button>
            </Link>
          }
        >
          <Table
            columns={columns}
            data={recentOrgs}
            isLoading={loading}
            emptyMessage="No organizations registered yet."
          />
        </Card>
      </div>
    </AppLayout>
  );
}
