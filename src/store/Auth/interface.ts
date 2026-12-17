import type { IUser } from '../../interfaces/User';

// booting — идёт проверка сохранённого токена при загрузке страницы
export type AuthStatus = 'booting' | 'anonymous' | 'authenticated';

export interface IAuthStore {
    user: IUser | null;
    status: AuthStatus;
    register: (nickname: string, email: string, password: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    bootstrap: () => Promise<void>;
}
