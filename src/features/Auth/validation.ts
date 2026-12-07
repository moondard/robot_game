/*
Клиентская валидация формы: мгновенная подсказка до отправки.
Правила дублируют backend/app/validators.py — держим их синхронно,
сервер всё равно проверяет данные сам.
*/

export const ALLOWED_EMAIL_DOMAINS = [
    'gmail.com', 'googlemail.com',
    'mail.ru', 'inbox.ru', 'bk.ru', 'list.ru', 'internet.ru',
    'yandex.ru', 'ya.ru', 'yandex.com',
    'icloud.com', 'me.com',
    'outlook.com', 'hotmail.com', 'live.com',
    'yahoo.com',
    'rambler.ru',
] as const;

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const NICKNAME_RE = /^[A-Za-zА-Яа-яЁё0-9_-]{3,20}$/;

export function validateNickname(value: string): string | null {
    if (!NICKNAME_RE.test(value.trim())) {
        return 'Никнейм: от 3 до 20 символов — буквы, цифры, дефис и подчёркивание';
    }
    return null;
}

export function validateEmail(value: string): string | null {
    const email = value.trim().toLowerCase();
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
        return 'Введите корректный адрес почты';
    }
    const domain = email.split('@')[1];
    if (!ALLOWED_EMAIL_DOMAINS.includes(domain as (typeof ALLOWED_EMAIL_DOMAINS)[number])) {
        return 'Такой домен почты не поддерживается. Используйте gmail.com, mail.ru, icloud.com и т.п.';
    }
    return null;
}

export function validatePassword(value: string): string | null {
    if (value.length < 8 || value.length > 64) {
        return 'Пароль: от 8 до 64 символов';
    }
    if (/\s/.test(value)) {
        return 'Пароль не должен содержать пробелов';
    }
    if (!/[A-Za-zА-Яа-яЁё]/.test(value) || !/[0-9]/.test(value)) {
        return 'Добавьте хотя бы одну букву и одну цифру';
    }
    return null;
}
