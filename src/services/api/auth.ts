import type { IUser } from '../../interfaces/User';
import { apiRequest } from './client';

export interface IAuthResponse {
  access_token: string;
  token_type: string;
  user: IUser;
}

export function registerUser(nickname: string, email: string, password: string): Promise<IAuthResponse> {
  return apiRequest('/auth/register', { method: 'POST', body: { nickname, email, password } });
}

export function loginUser(email: string, password: string): Promise<IAuthResponse> {
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } });
}

export function fetchCurrentUser(): Promise<{ user: IUser }> {
  return apiRequest('/auth/me');
}

export function logoutUser(): Promise<undefined> {
  return apiRequest('/auth/logout', { method: 'POST' });
}
