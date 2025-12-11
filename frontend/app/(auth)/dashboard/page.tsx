import { Metadata } from 'next';
import Link from 'next/link';
import { getEscrows } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Dashboard - Escrow AI Platform',
  description: 'Your Escrow AI Platform dashboard',
};

function getStatusColor(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800';
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-800';
    case 'COMPLETED':
      return 'bg-blue-100 text-blue-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    case 'DISPUTED':
      return 'bg-orange-100 text-orange-800';
    case 'IN_REVIEW':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function formatDate(dateString?: string): string {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export default async function DashboardPage() {
  let escrows = [];
  let error = null;

  try {
    escrows = await getEscrows();
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load escrows';
    console.error('Error loading escrows:', err);
  }

  const totalEscrows = escrows.length;
  const activeEscrows = escrows.filter((e) => e.status === 'ACTIVE').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Upload Document
            </Link>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">E</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Escrows
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {totalEscrows}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">A</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Active Escrows
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {activeEscrows}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Escrow Transactions List */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Escrow Transactions</h2>
            </div>

            {error && (
              <div className="p-6">
                <div className="rounded-md bg-red-50 p-4">
                  <div className="text-sm text-red-800">
                    Error loading escrows: {error}
                  </div>
                </div>
              </div>
            )}

            {!error && escrows.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-gray-500 mb-4">No escrow transactions found.</p>
                <Link
                  href="/escrow"
                  className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Create your first escrow →
                </Link>
              </div>
            )}

            {!error && escrows.length > 0 && (
              <div className="divide-y divide-gray-200">
                {escrows.map((escrow) => (
                  <div
                    key={escrow.id}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {escrow.title}
                          </h3>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              escrow.status,
                            )}`}
                          >
                            {escrow.status.replace('_', ' ')}
                          </span>
                        </div>
                        {escrow.description && (
                          <p className="text-sm text-gray-600 mb-2">
                            {escrow.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <span>
                            <span className="font-medium">Amount:</span>{' '}
                            {formatCurrency(Number(escrow.amount))}
                          </span>
                          <span>
                            <span className="font-medium">Closing Date:</span>{' '}
                            {formatDate(escrow.completedAt)}
                          </span>
                          <span>
                            <span className="font-medium">Created:</span>{' '}
                            {formatDate(escrow.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-6 flex gap-2">
                        <Link
                          href={`/escrow/${escrow.id}`}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
