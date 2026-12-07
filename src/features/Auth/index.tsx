import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { ApiError } from '../../services/api/client';
import { useAuthStore } from '../../store/Auth/useAuthStore';
import { validateEmail, validateNickname, validatePassword } from './validation';

import './styles.scss';

// Ошибки по конкретным полям: заполняются клиентской валидацией
interface IFieldErrors {
    nickname?: string;
    email?: string;
    password?: string;
}

// Экран авторизации: вход и регистрация через API
export function Auth() {
    const navigate = useNavigate();
    const status = useAuthStore((state) => state.status);
    const register = useAuthStore((state) => state.register);
    const login = useAuthStore((state) => state.login);

    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [nickname, setNickname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<IFieldErrors>({});
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);

    // Сессия уже поднята — форма логина не нужна
    if (status === 'authenticated') {
        return <Navigate to="/menu" replace />;
    }

    const switchMode = (next: 'login' | 'register') => {
        setMode(next);
        setFieldErrors({});
        setFormError('');
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setFormError('');

        if (mode === 'register') {
            // Сначала клиентская валидация: мгновенная подсказка без похода на сервер
            const errors: IFieldErrors = {
                nickname: validateNickname(nickname) ?? undefined,
                email: validateEmail(email) ?? undefined,
                password: validatePassword(password) ?? undefined,
            };
            if (errors.nickname || errors.email || errors.password) {
                setFieldErrors(errors);
                return;
            }
        } else if (!email.trim() || !password.trim()) {
            setFormError('Заполните все поля');
            return;
        }

        setFieldErrors({});
        setLoading(true);
        try {
            if (mode === 'register') {
                await register(nickname.trim(), email.trim(), password);
            } else {
                await login(email.trim(), password);
            }
            navigate('/menu');
        } catch (error) {
            setFormError(
                error instanceof ApiError
                    ? error.message
                    : 'Не удалось выполнить запрос. Попробуйте ещё раз.',
            );
        } finally {
            setLoading(false);
        }
    };

    const fieldError = (field: keyof IFieldErrors) =>
        fieldErrors[field] ? (
            <span className="auth-form__field-error">{fieldErrors[field]}</span>
        ) : null;

    return (
        <div className="auth-screen">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="auth-logo__robot">🤖</div>
                    <h1 className="auth-logo__title">Robot Programmer</h1>
                </div>

                <div className="auth-tabs">
                    <button
                        className={`auth-tabs__tab ${mode === 'login' ? 'active' : ''}`}
                        onClick={() => switchMode('login')}
                    >
                        Вход
                    </button>
                    <button
                        className={`auth-tabs__tab ${mode === 'register' ? 'active' : ''}`}
                        onClick={() => switchMode('register')}
                    >
                        Регистрация
                    </button>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {mode === 'register' && (
                        <label className="auth-form__label">
                            Никнейм
                            <input
                                type="text"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                placeholder="Как вас звать в игре"
                                className={`auth-form__input ${fieldErrors.nickname ? 'auth-form__input--invalid' : ''}`}
                                disabled={loading}
                            />
                            {fieldError('nickname')}
                        </label>
                    )}

                    <label className="auth-form__label">
                        Email
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@gmail.com"
                            className={`auth-form__input ${fieldErrors.email ? 'auth-form__input--invalid' : ''}`}
                            disabled={loading}
                        />
                        {fieldError('email')}
                    </label>

                    <label className="auth-form__label">
                        Пароль
                        <div className="auth-form__password-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className={`auth-form__input ${fieldErrors.password ? 'auth-form__input--invalid' : ''}`}
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="auth-form__eye"
                                onClick={() => setShowPassword((v) => !v)}
                                disabled={loading}
                            >
                                {showPassword ? '🙈' : '👁'}
                            </button>
                        </div>
                        {fieldError('password')}
                    </label>

                    {formError && <div className="auth-form__error">{formError}</div>}

                    <button type="submit" className="auth-form__submit" disabled={loading}>
                        {loading ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                    </button>
                </form>
            </div>
        </div>
    );
}
