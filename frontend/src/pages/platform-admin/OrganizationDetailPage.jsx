import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { getOrganizationById } from '@/services/organizationService';
import { ROUTES } from '@/constants/routes';
import { ArrowLeft, Building2, Mail, Phone, MapPin, Calendar } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function OrganizationDetailPage() {
  const { id } = useParams();
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrg = async () => {
      try {
        setLoading(true);
        const res = await getOrganizationById(id);
        setOrg(res.data);
      } catch (err) {
        console.error('Failed to get org detail', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrg();
  }, [id]);

  if (loading) {
    return (
      <AppLayout title="Organization Detail">
        <div className="flex justify-center p-12">
          <Spinner size="lg" />
        </div>
      </AppLayout>
    );
  }

  if (!org) {
    return (
      <AppLayout title="Organization Not Found">
        <div className="text-center p-8">
          <p className="text-gray-500">Organization not found.</p>
          <Link to={ROUTES.PLATFORM_ORGS}>
            <Button variant="secondary" className="mt-4">
              Back to Organizations
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Organization: ${org.name}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.PLATFORM_ORGS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Organizations
          </Link>
        </div>

        {/* Profile Card */}
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-2xl">
                {org.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-bold text-gray-900">{org.name}</h1>
                  <Badge status={org.status} />
                </div>
                <p className="text-xs text-gray-500 mt-1 capitalize">
                  Type: {org.type?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100 text-sm">
            <div className="flex items-center gap-3 text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{org.email}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{org.phone || 'No phone recorded'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span>{org.address || 'No address recorded'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Created on {formatDate(org.created_at)}</span>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
