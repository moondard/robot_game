import type { IUser } from '../User';

// Ответ сервера на регистрацию и вход: токен + пользователь
export interface IAuthResponse {
    access_token: string;
    token_type: string;
    user: IUser;
}
