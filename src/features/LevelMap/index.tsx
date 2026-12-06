import { useNavigate } from 'react-router-dom';

import type { Chapter } from '../../interfaces/Level';

import { useProgressStore } from '../../store/Progress/useProgressStore';

import { LevelCard } from '../../components/LevelCard';

import './styles.scss';

// Порядок и названия глав на карте
const CHAPTER_ORDER: Chapter[] = ['basics', 'collect', 'conditions', 'loops', 'exam'];

const CHAPTER_TITLES: Record<Chapter, string> = {
    basics: 'Глава 1 · Основы движения',
    collect: 'Глава 2 · Сбор монет',
    conditions: 'Глава 3 · Условия',
    loops: 'Глава 4 · Циклы',
    exam: 'Глава 5 · Экзамен',
};

/*
Карта уровней: главы с карточками, счётчик монет, прогресс.
Уровни открываются последовательно — после прохождения предыдущего.
*/
export function LevelMap() {
    const navigate = useNavigate();
    const levels = useProgressStore((s) => s.levels);
    const coins = useProgressStore((s) => s.coins);

    // Подсчёт пройденных для прогресс-бара
    const completed = levels.filter((l) => l.status === 'completed').length;

    return (
        <div className="level-map">
            <header className="level-map__header">
                <button className="level-map__back" onClick={() => navigate('/menu')}>
                    ← Назад
                </button>
                <h1 className="level-map__title">Карта уровней</h1>
                <div className="level-map__coins">🪙 {coins}</div>
            </header>

            {/* Прогресс: сколько пройдено из 25 */}
            <div className="level-map__progress">
                Пройдено: {completed} / {levels.length}
            </div>

            {CHAPTER_ORDER.map((chapter) => {
                const chapterLevels = levels.filter((level) => level.chapter === chapter);
                if (chapterLevels.length === 0) return null;

                return (
                    <section key={chapter} className="level-map__chapter">
                        <h2 className="level-map__chapter-title">
                            {CHAPTER_TITLES[chapter]}
                        </h2>
                        <div className="level-map__grid">
                            {chapterLevels.map((level) => (
                                <LevelCard key={level.id} level={level} />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
