// Токен доступа хранится в localStorage: сессия переживает перезагрузку страницы.
// Учебный проект: HttpOnly-cookie — тема отдельного этапа.
const TOKEN_KEY = 'robot-game-token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
