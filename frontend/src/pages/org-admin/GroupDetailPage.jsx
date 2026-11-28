import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import {
  getGroupById,
  getGroupMembers,
  addMemberToGroup,
  removeMemberFromGroup,
} from '@/services/groupService';
import { getMembers } from '@/services/memberService';
import { ROUTES } from '@/constants/routes';
import { ArrowLeft, Plus, UserMinus, Layers } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function GroupDetailPage() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [allMembers, setAllMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [grpRes, memRes] = await Promise.all([
        getGroupById(id),
        getGroupMembers(id),
      ]);
      setGroup(grpRes.data);
      setGroupMembers(memRes.data || []);
    } catch (err) {
      console.error('Failed to load group details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const openAddModal = async () => {
    try {
      const res = await getMembers({ page: 1, page_size: 100 });
      setAllMembers(res.data?.items || []);
      setAddModalOpen(true);
      setSelectedMemberId('');
      setErrorMsg('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedMemberId) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      await addMemberToGroup(id, selectedMemberId);
      setAddModalOpen(false);
      loadData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to add member to group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the group?')) return;
    try {
      await removeMemberFromGroup(id, memberId);
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to remove member');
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
      key: 'is_active',
      header: 'Status',
      render: (row) => (
        <Badge status={row.is_active ? 'active' : 'inactive'} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => handleRemoveMember(row.id)}
        >
          <UserMinus className="w-4 h-4 mr-1" /> Remove
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <AppLayout title="Group Detail">
        <div className="flex justify-center p-12">
          <Spinner size="lg" />
        </div>
      </AppLayout>
    );
  }

  if (!group) {
    return (
      <AppLayout title="Group Not Found">
        <div className="text-center p-8">
          <p className="text-gray-500">Group not found.</p>
          <Link to={ROUTES.ORG_GROUPS}>
            <Button variant="secondary" className="mt-4">
              Back to Groups
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  // Filter out members who are already in group
  const existingIds = new Set(groupMembers.map((m) => m.id));
  const availableMembers = allMembers.filter((m) => !existingIds.has(m.id));

  return (
    <AppLayout title={`Group: ${group.name}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.ORG_GROUPS}
            className="inline-flex items-center text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Groups
          </Link>
        </div>

        {/* Group Header Card */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-gray-900">{group.name}</h1>
                  <Badge status={group.is_active ? 'active' : 'inactive'} />
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {group.description || 'No description provided'}
                </p>
              </div>
            </div>

            <Button variant="primary" onClick={openAddModal}>
              <Plus className="w-4 h-4 mr-1.5" /> Enrol Member in Group
            </Button>
          </div>
        </Card>

        {/* Group Members Table */}
        <Card
          title={`Enrolled Members (${groupMembers.length})`}
          subtitle="Students currently enrolled in this group/class"
        >
          <Table
            columns={columns}
            data={groupMembers}
            isLoading={false}
            emptyMessage="No members currently in this group."
          />
        </Card>

        {/* Add Member Modal */}
        <Modal
          isOpen={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          title="Add Member to Group"
        >
          <form onSubmit={handleAddMember} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg">
                {errorMsg}
              </div>
            )}
            <Select
              label="Select Member / Student"
              options={[
                { value: '', label: '-- Choose a student to add --' },
                ...availableMembers.map((m) => ({
                  value: m.id,
                  label: `${m.full_name} (${m.roll_number || 'No Roll'})`,
                })),
              ]}
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                loading={submitting}
                disabled={!selectedMemberId}
              >
                Add Member
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
