import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../../store/Auth/useAuthStore';

import './styles.scss';

// Главное меню: шапка с пользователем, навигация по разделам
export function MainMenu() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    // Выход: удаляем токен (и на клиенте, и на сервере) и возвращаемся на логин
    const handleLogout = () => {
        void logout();
        navigate('/login');
    };

    return (
        <div className="main-menu">
            <header className="main-menu__header">
                <div className="main-menu__user">
                    <div className="main-menu__avatar">🤖</div>
                    <div className="main-menu__user-info">
                        <span className="main-menu__nickname">{user?.nickname}</span>
                        <span className="main-menu__email">{user?.email}</span>
                    </div>
                </div>
                <button className="main-menu__logout" onClick={handleLogout}>
                    Выйти
                </button>
            </header>

            <main className="main-menu__content">
                <div className="main-menu__robot">🤖</div>
                <h1 className="main-menu__title">Robot Programmer</h1>
                <p className="main-menu__subtitle">
                    Научи робота думать, собирая блоки кода
                </p>

                <nav className="main-menu__nav">
                    <button
                        className="main-menu__btn main-menu__btn--primary"
                        onClick={() => navigate('/map')}
                    >
                        ▶ Играть
                    </button>
                    <button
                        className="main-menu__btn"
                        onClick={() => navigate('/shop')}
                    >
                        🛒 Магазин
                    </button>
                    <button
                        className="main-menu__btn"
                        onClick={() => navigate('/leaderboard')}
                    >
                        🏅 Лидеры
                    </button>
                    <button
                        className="main-menu__btn"
                        onClick={() => navigate('/achievements')}
                    >
                        🏆 Достижения
                    </button>
                </nav>
            </main>
        </div>
    );
}