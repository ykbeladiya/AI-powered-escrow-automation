const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

import { getAuthTokenClient } from './auth-client';

/**
 * Gets the authorization header with JWT token
 */
function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' 
    ? getAuthTokenClient() 
    : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

export interface EscrowTransaction {
  id: string;
  title: string;
  description?: string;
  amount: number;
  status: 'PENDING' | 'ACTIVE' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Document {
  id: string;
  filename: string;
  originalFilename: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  escrowTransactionId: string;
  status: string;
  createdAt: string;
}

/**
 * Fetches all escrow transactions
 */
export async function getEscrows(): Promise<EscrowTransaction[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/escrow`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch escrows: ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching escrows:', error);
    throw error;
  }
}

/**
 * Fetches a single escrow transaction by ID
 */
export async function getEscrow(id: string): Promise<EscrowTransaction> {
  try {
    const response = await fetch(`${API_BASE_URL}/escrow/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch escrow: ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching escrow:', error);
    throw error;
  }
}

/**
 * Uploads a document to the backend
 */
export async function uploadDocument(
  file: File,
  escrowTransactionId: string,
  onProgress?: (progress: number) => void,
): Promise<Document> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('escrowTransactionId', escrowTransactionId);

    const xhr = new XMLHttpRequest();

    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (e) {
            reject(new Error('Failed to parse response'));
          }
        } else {
          reject(new Error(`Upload failed: ${xhr.statusText}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      const token = getAuthTokenClient();
      xhr.open('POST', `${API_BASE_URL}/documents/upload`);
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      xhr.send(formData);
    });
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
}

/**
 * Fetches all documents for an escrow transaction
 */
export async function getDocuments(escrowTransactionId?: string): Promise<Document[]> {
  try {
    const url = escrowTransactionId
      ? `${API_BASE_URL}/documents?escrowTransactionId=${escrowTransactionId}`
      : `${API_BASE_URL}/documents`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch documents: ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw error;
  }
}

