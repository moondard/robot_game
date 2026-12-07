import { create } from 'zustand';

import type { IUser } from '../../interfaces/User';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../../services/api/auth';
import { clearToken, getToken, setToken } from '../../services/api/token';

// booting — идёт проверка сохранённого токена при загрузке страницы
export type AuthStatus = 'booting' | 'anonymous' | 'authenticated';

interface IAuthStore {
  user: IUser | null;
  status: AuthStatus;
  register: (nickname: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
}

// Bootstrap должен выполниться один раз за загрузку страницы,
// даже если StrictMode вызовет эффект дважды
let bootstrapPromise: Promise<void> | null = null;

export const useAuthStore = create<IAuthStore>()((set) => ({
  user: null,
  status: 'booting',

  register: async (nickname, email, password) => {
    const response = await registerUser(nickname, email, password);
    setToken(response.access_token);
    set({ user: response.user, status: 'authenticated' });
  },

  login: async (email, password) => {
    const response = await loginUser(email, password);
    setToken(response.access_token);
    set({ user: response.user, status: 'authenticated' });
  },

  logout: async () => {
    try {
      await logoutUser();
    } catch {
      // Выход не должен блокироваться сетевой ошибкой: токен всё равно удаляем
    }
    clearToken();
    set({ user: null, status: 'anonymous' });
  },

  bootstrap: () => {
    if (!bootstrapPromise) {
      bootstrapPromise = (async () => {
        const token = getToken();
        if (!token) {
          set({ status: 'anonymous' });
          return;
        }
        try {
          const response = await fetchCurrentUser();
          set({ user: response.user, status: 'authenticated' });
        } catch {
          // Токен недействителен или сервер недоступен — начинаем с гостевого экрана
          clearToken();
          set({ user: null, status: 'anonymous' });
        }
      })();
    }
    return bootstrapPromise;
  },
}));
