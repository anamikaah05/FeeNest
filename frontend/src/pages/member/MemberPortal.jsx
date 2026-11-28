import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import useAuth from '@/hooks/useAuth';
import { CreditCard, History, AlertCircle } from 'lucide-react';

export default function MemberPortal() {
  const { user } = useAuth();

  return (
    <AppLayout title="Student / Member Portal">
      <div className="space-y-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Welcome, {user?.full_name}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Access assigned fee obligations, make secure online payments, and download official receipts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Card className="border-l-4 border-l-primary-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Outstanding Balance
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">$0.00</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-emerald-600 font-medium mt-3">
              All fee obligations up to date
            </p>
          </Card>

          <Card className="border-l-4 border-l-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Past Payments
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">0</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Payment history and digital receipts
            </p>
          </Card>
        </div>

        <Card title="Student Fee Obligations">
          <div className="p-6 text-center text-xs text-gray-400">
            <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            No fee schedule assigned yet. Your institution will post upcoming term fees here.
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
