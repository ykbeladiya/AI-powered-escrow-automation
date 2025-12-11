import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Escrows - Escrow AI Platform',
  description: 'View and manage your escrow transactions',
};

interface Escrow {
  id: string;
  title: string;
  status: 'active' | 'pending' | 'completed' | 'cancelled';
  amount: number;
  createdDate: string;
  parties: string[];
}

async function getEscrows(): Promise<Escrow[]> {
  // This would typically fetch from your API
  // For now, returning mock data
  return [
    {
      id: '1',
      title: 'Real Estate Transaction - 123 Main St',
      status: 'active',
      amount: 500000,
      createdDate: '2024-01-15',
      parties: ['Buyer: John Doe', 'Seller: Jane Smith'],
    },
    {
      id: '2',
      title: 'Software License Agreement',
      status: 'pending',
      amount: 25000,
      createdDate: '2024-01-20',
      parties: ['Licensee: ABC Corp', 'Licensor: XYZ Inc'],
    },
    {
      id: '3',
      title: 'Consulting Services Contract',
      status: 'completed',
      amount: 15000,
      createdDate: '2024-01-10',
      parties: ['Client: Tech Solutions', 'Consultant: Expert LLC'],
    },
    {
      id: '4',
      title: 'Equipment Purchase Agreement',
      status: 'active',
      amount: 75000,
      createdDate: '2024-01-18',
      parties: ['Buyer: Manufacturing Co', 'Seller: Equipment Inc'],
    },
  ];
}

function getStatusColor(status: Escrow['status']): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'completed':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default async function EscrowListPage() {
  const escrows = await getEscrows();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Escrows</h1>
            <Link
              href="/escrow/new"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Create New Escrow
            </Link>
          </div>

          {/* Filters */}
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <div className="flex flex-wrap gap-4">
              <select className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                <option>All Status</option>
                <option>Active</option>
                <option>Pending</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
              <input
                type="text"
                placeholder="Search escrows..."
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 flex-1 min-w-[200px]"
              />
            </div>
          </div>

          {/* Escrows List */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="divide-y divide-gray-200">
              {escrows.map((escrow) => (
                <div key={escrow.id} className="p-6 hover:bg-gray-50 transition-colors">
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
                          {escrow.status.charAt(0).toUpperCase() + escrow.status.slice(1)}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">Amount:</span> $
                          {escrow.amount.toLocaleString()}
                        </p>
                        <p>
                          <span className="font-medium">Created:</span> {escrow.createdDate}
                        </p>
                        <div>
                          <span className="font-medium">Parties:</span>
                          <ul className="list-disc list-inside ml-2">
                            {escrow.parties.map((party, idx) => (
                              <li key={idx}>{party}</li>
                            ))}
                          </ul>
                        </div>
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
          </div>

          {escrows.length === 0 && (
            <div className="bg-white shadow rounded-lg p-12 text-center">
              <p className="text-gray-500">No escrows found. Create your first escrow to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

