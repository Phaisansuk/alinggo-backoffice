import api from '@/lib/api';

// Define the types for credentials and the expected API response
// It's good practice to keep these types reusable.
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: { 
    id: string; 
    email: string; 
    role: string; 
  };
}

/**
 * Handles the user login API call.
 * @param credentials - The user's email and password.
 * @returns The API response data containing the token and user info.
 */
export const loginUser = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  // We use .data directly as the Axios interceptor will handle errors.
  const { data } = await api.post<LoginResponse>('/api/v1/auth/login', credentials);
  return data;
};

// You can add other auth-related API functions here in the future
// export const getProfile = async (): Promise<User> => {
//   const { data } = await api.get('/auth/profile');
//   return data;
// };