import { Metadata } from 'next';
import DocumentUploadForm from './upload-form';

export const metadata: Metadata = {
  title: 'Upload Documents - Escrow AI Platform',
  description: 'Upload and manage your documents',
};

export default function UploadDocumentsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Documents</h1>

          <div className="bg-white shadow rounded-lg p-6">
            <DocumentUploadForm />
          </div>

          {/* Recent Uploads */}
          <div className="bg-white shadow rounded-lg p-6 mt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Uploads</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-indigo-600 text-sm font-semibold">PDF</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">contract.pdf</p>
                    <p className="text-sm text-gray-500">Uploaded 2 hours ago</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Processed
                  </span>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700">
                    View
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-indigo-600 text-sm font-semibold">DOC</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">agreement.docx</p>
                    <p className="text-sm text-gray-500">Uploaded 1 day ago</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Processing
                  </span>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700">
                    View
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-indigo-600 text-sm font-semibold">PDF</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">invoice.pdf</p>
                    <p className="text-sm text-gray-500">Uploaded 3 days ago</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Processed
                  </span>
                  <button className="text-sm text-indigo-600 hover:text-indigo-700">
                    View
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

