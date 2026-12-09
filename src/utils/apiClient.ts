// src/utils/apiClient.ts
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'https://manga.asfischolar.org';

export const useApiClient = () => {
  const { getAuthToken } = useAuth();

  const request = async (method: string, url: string, body?: any, isFormData = false) => {
    const token = getAuthToken();

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`
    };

    if (body !== undefined && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_BASE}${url}`, {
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
