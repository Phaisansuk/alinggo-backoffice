import api from './api';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * Sends an HTTP request using the shared Axios `api` instance and returns the typed response.
 *
 * Generic over the expected response payload type `T`.
 *
 * @template T - Expected type of the response data (accessible via `response.data`).
 * @param config - Axios request configuration (method, url, headers, params, data, etc.).
 * @returns A Promise resolving to an `AxiosResponse<T>`.
 * @throws Will reject with an `AxiosError` when the request fails; error objects may include response details.
 * @example
 * const response = await apiInstance<User>({ method: 'get', url: '/users/1' });
 * const user: User = response.data;
 */
export const apiInstance = <T>(
  config: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api(config);
};

export default apiInstance;