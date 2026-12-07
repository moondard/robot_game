// Пользователь приходит с сервера (backend/app/routers/auth.py)
export interface IUser {
  id: number;
  nickname: string;
  email: string;
}
