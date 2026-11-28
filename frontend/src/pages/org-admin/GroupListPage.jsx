import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { getGroups, createGroup, updateGroupStatus } from '@/services/groupService';
import { getBranches } from '@/services/branchService';
import { ROUTES, buildRoute } from '@/constants/routes';
import { Link } from 'react-router-dom';
import { Plus, Layers, Eye, Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function GroupListPage() {
  const [groups, setGroups] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    branch_id: '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const res = await getGroups();
      setGroups(res.data || []);
    } catch (err) {
      console.error('Failed to load groups', err);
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
    fetchGroups();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await createGroup({
        name: formData.name,
        description: formData.description || null,
        branch_id: formData.branch_id || null,
      });
      setModalOpen(false);
      setFormData({ name: '', description: '', branch_id: '' });
      fetchGroups();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (group) => {
    try {
      await updateGroupStatus(group.id, !group.is_active);
      fetchGroups();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update group status');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Group / Batch Name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-400">{row.description || 'No description'}</p>
          </div>
        </div>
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
          <Link to={buildRoute(ROUTES.ORG_GROUP_DETAIL, row.id)}>
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4 mr-1" /> View Members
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
    <AppLayout title="Groups & Batches">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Groups / Cohorts</h1>
            <p className="text-xs text-gray-500 mt-1">
              Organize students into classes, batches, or study tracks to bulk assign fees.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" /> Create Group
          </Button>
        </div>

        <Table
          columns={columns}
          data={groups}
          isLoading={loading}
          emptyMessage="No groups configured yet."
        />

        {/* Create Group Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Create New Group / Batch"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg">
                {errorMsg}
              </div>
            )}
            <Input
              label="Group Name"
              placeholder="e.g. Grade 10 - Section A"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Description (Optional)"
              placeholder="e.g. Academic year 2024-2025 Science cohort"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
            <Select
              label="Branch (Optional)"
              options={[
                { value: '', label: 'All Branches / Campus-wide' },
                ...branches.map((b) => ({ value: b.id, label: b.name })),
              ]}
              value={formData.branch_id}
              onChange={(e) =>
                setFormData({ ...formData, branch_id: e.target.value })
              }
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" type="submit" loading={submitting}>
                Save Group
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
