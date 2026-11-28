import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import {
  getBranches,
  createBranch,
  updateBranchStatus,
} from '@/services/branchService';
import { Plus, GitBranch, Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function BranchListPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', address: '' });
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const res = await getBranches();
      setBranches(res.data || []);
    } catch (err) {
      console.error('Failed to load branches', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await createBranch(formData);
      setModalOpen(false);
      setFormData({ name: '', address: '' });
      fetchBranches();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to create branch');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (branch) => {
    try {
      await updateBranchStatus(branch.id, !branch.is_active);
      fetchBranches();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update branch status');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Branch Name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </div>
          <span className="font-semibold text-gray-900">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (row) => row.address || '—',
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
      ),
    },
  ];

  return (
    <AppLayout title="Branches">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Branches</h1>
            <p className="text-xs text-gray-500 mt-1">
              Configure campuses, physical buildings, or affiliate locations.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" /> Add Branch
          </Button>
        </div>

        <Table
          columns={columns}
          data={branches}
          isLoading={loading}
          emptyMessage="No branches configured yet."
        />

        {/* Add Branch Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add New Branch"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg">
                {errorMsg}
              </div>
            )}
            <Input
              label="Branch Name"
              placeholder="e.g. North Campus"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Location / Address"
              placeholder="e.g. 450 Academic Way"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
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
                Save Branch
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
