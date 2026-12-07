import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { fetchLeaderboard } from '../../services/api/leaderboard';
import type { ILeaderboardEntry } from '../../services/api/leaderboard';
import { useAuthStore } from '../../store/Auth/useAuthStore';

import './styles.scss';

/*
Экран общего рейтинга: сумма звёзд по всем уровням.
Данные приходят с сервера при каждом открытии страницы.

Загрузка выводится как производное состояние: эффект не вызывает
setState синхронно (правило react-hooks/set-state-in-effect).
*/
export function Leaderboard() {
    const navigate = useNavigate();
    const currentUserId = useAuthStore((state) => state.user?.id ?? null);

    const [entries, setEntries] = useState<ILeaderboardEntry[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    // Смена ключа перезапускает загрузку (кнопка «Повторить»)
    const [reloadKey, setReloadKey] = useState(0);

    // До первого успешного ответа считаем экран загружающимся
    const loading = entries === null && error === null;

    useEffect(() => {
        let cancelled = false;

        fetchLeaderboard(20)
            .then((response) => {
                if (!cancelled) {
                    setEntries(response.entries);
                    setError(null);
                }
            })
            .catch((loadError: unknown) => {
                if (!cancelled) {
                    setError(loadError instanceof Error
                        ? loadError.message
                        : 'Не удалось загрузить рейтинг');
                }
            });

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    const medal = (rank: number) =>
        rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : String(rank);

    return (
        <div className="leaderboard">
            <header className="leaderboard__header">
                <button className="leaderboard__back" onClick={() => navigate('/menu')}>
                    ← Назад
                </button>
                <h1 className="leaderboard__title">Рейтинг</h1>
                <div className="leaderboard__hint">по сумме звёзд</div>
            </header>

            {loading && <div className="leaderboard__status">Загрузка…</div>}

            {!loading && error !== null && (
                <div className="leaderboard__error">
                    {error}
                    <button
                        className="leaderboard__retry"
                        onClick={() => setReloadKey((key) => key + 1)}
                    >
                        Повторить
                    </button>
                </div>
            )}

            {!loading && error === null && entries !== null && entries.length === 0 && (
                <div className="leaderboard__status">
                    Пока никто не прошёл ни одного уровня. Стань первым! 🚀
                </div>
            )}

            {!loading && error === null && entries !== null && entries.length > 0 && (
                <table className="leaderboard__table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Игрок</th>
                            <th>★</th>
                            <th>Уровни</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map((entry) => (
                            <tr
                                key={entry.user_id}
                                className={entry.user_id === currentUserId
                                    ? 'leaderboard__row leaderboard__row--me'
                                    : 'leaderboard__row'}
                            >
                                <td className="leaderboard__rank">{medal(entry.rank)}</td>
                                <td>{entry.nickname}</td>
                                <td>{entry.total_stars}</td>
                                <td>{entry.completed_levels} / 25</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
