import { useNavigate } from 'react-router-dom';

import { getProgressLabelForView, useAchievementViews } from './selectors';

import './styles.scss';

/*
Экран достижений.
Отдельного состояния разблокировки нет: статус вычисляется из прогресса стора,
поэтому после перезагрузки достижения сбрасываются вместе с ним.
*/
export function Achievements() {
    const navigate = useNavigate();
    const items = useAchievementViews();

    const unlockedCount = items.filter((item) => item.unlocked).length;

    return (
        <div className="achievements">
            <header className="achievements__header">
                <button className="achievements__back" onClick={() => navigate('/menu')}>
                    ← Назад
                </button>
                <h1 className="achievements__title">Достижения</h1>
                <div className="achievements__counter">
                    {unlockedCount} / {items.length}
                </div>
            </header>

            <div className="achievements__grid">
                {items.map((item) => (
                    <div
                        key={item.achievement.id}
                        className={`achievements__card ${item.unlocked ? 'achievements__card--unlocked' : ''}`}
                    >
                        <div className="achievements__card-icon">{item.achievement.icon}</div>
                        <div className="achievements__card-name">{item.achievement.name}</div>
                        <div className="achievements__card-description">{item.achievement.description}</div>
                        {item.unlocked ? (
                            <div className="achievements__card-status">Получено</div>
                        ) : (
                            <div className="achievements__card-progress">
                                <div className="achievements__card-progress-label">
                                    {getProgressLabelForView(item)}
                                </div>
                                <div
                                    className="achievements__card-progress-bar"
                                    role="progressbar"
                                    aria-label={item.achievement.name}
                                    aria-valuemin={0}
                                    aria-valuemax={item.target}
                                    aria-valuenow={item.current}
                                >
                                    <div
                                        className="achievements__card-progress-fill"
                                        style={{ width: `${item.progress * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
