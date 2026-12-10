// src/utils/apiClient.ts
import { useAuth } from '../context/AuthContext';
import { API_BASE, UPLOAD_BASE, toJson } from '../lib/apiBase';

export const useApiClient = () => {
  const { getAuthToken } = useAuth();

  const request = async (method: string, url: string, body?: any, isFormData = false) => {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${getAuthToken()}`,
    };

    if (body !== undefined && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    // File uploads skip the serverless function, which has a 4.5 MB body limit.
    const base = isFormData ? UPLOAD_BASE : API_BASE;

    const response = await fetch(`${base}${url}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body)
    });

    return toJson(response);
  };

  const get = (url: string) => request('GET', url);
  const post = (url: string, body: any, isFormData = false) => request('POST', url, body, isFormData);
  const put = (url: string, body: any, isFormData = false) => request('PUT', url, body, isFormData);
  const patch = (url: string, body: any, isFormData = false) => request('PATCH', url, body, isFormData);
  const del = (url: string) => request('DELETE', url);

  return { get, post, put, patch, del };
};
