import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import { CreditCard, Clock, Receipt, AlertCircle } from 'lucide-react';

export default function FinanceDashboard() {
  return (
    <AppLayout title="Finance & Payment Operations">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Payment & Reconciliation Hub
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Record offline bank payments, verify student deposits, and balance financial ledgers.
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card className="border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending Verifications
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">0</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Offline payments requiring verification (Module 3)
            </p>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Collections
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">$0.00</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Active ledger total (Module 3)
            </p>
          </Card>

          <Card className="border-l-4 border-l-primary-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receipts Issued
                </p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">0</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Automated receipts logged (Module 3)
            </p>
          </Card>
        </div>

        <Card title="Module 3 Handoff">
          <div className="flex items-start gap-3.5 p-4 bg-primary-50/50 rounded-xl border border-primary-100 text-xs text-primary-900">
            <AlertCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">
                Finance Workflows Ready for Module 3 Implementation
              </p>
              <p className="text-primary-700 leading-relaxed">
                Organization, user authentication, and student data are fully active.
                Module 3 will attach the Razorpay online gateway, offline payment verification,
                and double-entry financial ledger directly to this workspace.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
