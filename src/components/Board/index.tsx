import type { CSSProperties } from 'react';

import type { CellType, IRobotState } from '../../interfaces/Level';

import './styles.scss';

interface IBoardProps {
    grid: CellType[][];
    robot: IRobotState;
    isRunning?: boolean;
}

// Угол поворота стрелки направления (базовое направление стрелки — вправо)
const DIRECTION_ROTATION: Record<string, number> = {
    up: -90,
    right: 0,
    down: 90,
    left: 180,
};

/*
Игровое поле: сетка клеток, монеты, выход.
Робот — отдельный слой поверх клеток: позиция через left/top,
поэтому движение между клетками анимируется CSS-переходом.
Монета под роботом не пропадает — содержимое клетки всегда видно.
*/
export function Board({ grid, robot, isRunning = false }: IBoardProps) {
    const cols = grid[0]?.length ?? 0;
    const rotation = DIRECTION_ROTATION[robot.direction] ?? 0;

    const robotStyle: CSSProperties = {
        left: `calc(${robot.x} * (var(--board-cell) + var(--board-gap)))`,
        top: `calc(${robot.y} * (var(--board-cell) + var(--board-gap)))`,
    };

    return (
        <div className="board">
            <div className="board__field">
                <div
                    className="board__grid"
                    style={{ '--board-cols': cols } as CSSProperties}
                >
                    {grid.map((row, y) =>
                        row.map((cell, x) => (
                            <div
                                key={`${x}-${y}`}
                                className={`board__cell board__cell--${cell}`}
                            >
                                {cell === 'exit' && '🚪'}
                                {cell === 'coin' && '🪙'}
                            </div>
                        )),
                    )}
                </div>
                <div
                    className={`board__robot ${isRunning ? 'board__robot--running' : ''}`}
                    style={robotStyle}
                >
                    <span className="board__robot-icon">🤖</span>
                    <span
                        className="board__robot-dir"
                        style={{ transform: `rotate(${rotation}deg)` }}
                    >
                        ➡️
                    </span>
                </div>
            </div>
        </div>
    );
}
