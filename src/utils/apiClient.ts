// src/utils/apiClient.ts
import { useAuth } from '../context/AuthContext';
import { API_BASE, UPLOAD_BASE } from '../lib/apiBase';

export const useApiClient = () => {
  const { getAuthToken } = useAuth();

  const request = async (method: string, url: string, body?: any, isFormData = false) => {
    const token = getAuthToken();

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`,
    };

    if (body !== undefined && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    // File uploads go straight to the backend, not through the serverless
    // function, which has a 4.5 MB body limit.
    const base = isFormData ? UPLOAD_BASE : API_BASE;

    const response = await fetch(`${base}${url}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body)
    });

    return handleResponse(response);
  };

  const get = (url: string) => request('GET', url);
  const post = (url: string, body: any, isFormData = false) => request('POST', url, body, isFormData);
  const put = (url: string, body: any, isFormData = false) => request('PUT', url, body, isFormData);
  const patch = (url: string, body: any, isFormData = false) => request('PATCH', url, body, isFormData);
  const del = (url: string) => request('DELETE', url);

  const handleResponse = async (response: Response) => {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || error.message || 'Request failed');
    }
    return response.json();
  };

  return { get, post, put, patch, del };
};
