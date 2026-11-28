import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { getMemberById, getMemberGroups } from '@/services/memberService';
import { ROUTES } from '@/constants/routes';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function MemberDetailPage() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [memRes, grpRes] = await Promise.all([
          getMemberById(id),
          getMemberGroups(id),
        ]);
        setMember(memRes.data);
        setGroups(grpRes.data || []);
      } catch (err) {
        console.error('Failed to load member profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <AppLayout title="Member Profile">
        <div className="flex justify-center p-12">
          <Spinner size="lg" />
        </div>
      </AppLayout>
    );
  }

  if (!member) {
    return (
      <AppLayout title="Member Not Found">
        <div className="text-center p-8">
          <p className="text-gray-500">Member not found.</p>
          <Link to={ROUTES.ORG_MEMBERS}>
            <Button variant="secondary" className="mt-4">
              Back to Members
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Member: ${member.full_name}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.ORG_MEMBERS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Members
          </Link>
        </div>

        {/* Profile Card */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-2xl">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-bold text-gray-900">
                    {member.full_name}
                  </h1>
                  <Badge status={member.is_active ? 'active' : 'inactive'} />
                </div>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  Roll / ID: {member.roll_number || 'Not assigned'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100 text-sm">
            <div className="flex items-center gap-3 text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{member.email || 'No email registered'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{member.phone || 'No phone registered'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span>{member.address || 'No address provided'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Enrolled on {formatDate(member.created_at)}</span>
            </div>
          </div>
        </Card>

        {/* Member Groups / Batches */}
        <Card
          title="Assigned Groups / Batches"
          subtitle="Classes or cohorts this student currently belongs to"
        >
          {groups.length === 0 ? (
            <p className="text-xs text-gray-400 py-2">
              This member is not assigned to any cohorts or classes yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <span
                  key={g.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700 text-xs font-medium border border-primary-100"
                >
                  <Layers className="w-3.5 h-3.5" />
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
