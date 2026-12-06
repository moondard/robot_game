import type { ILevel } from '../../interfaces/Level';

import { LEVELS } from '../../data/Levels';
import { REFERENCE_SOLUTIONS } from '../../data/Levels/solutions';

import { checkGoal, execute } from '../interpreter';
import { countBlocks } from '../program';

const DIRECTIONS = ['up', 'right', 'down', 'left'] as const;
type DirIndex = 0 | 1 | 2 | 3;

// Порядок направлений для BFS: up, right, down, left
function toDirIndex(direction: ILevel['start']['direction']): DirIndex {
    return DIRECTIONS.indexOf(direction) as DirIndex;
}

const DIR_VECTORS: Record<DirIndex, { dx: number; dy: number }> = {
    0: { dx: 0, dy: -1 },
    1: { dx: 1, dy: 0 },
    2: { dx: 0, dy: 1 },
    3: { dx: -1, dy: 0 },
};

/*
Минимальное число блоков (move/turn/pick) для победы без циклов.
BFS по состоянию (x, y, направление, маска собранных монет).
null — победа недостижима.
*/
export function solveMinBlocks(level: ILevel): number | null {
    const grid = level.grid;
    const height = grid.length;
    const width = grid[0].length;

    const coinIndex = new Map<string, number>();
    let coinCount = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (grid[y][x] === 'coin') {
                coinIndex.set(`${x},${y}`, coinCount);
                coinCount += 1;
            }
        }
    }

    const fullMask = (1 << coinCount) - 1;
    const needAll = level.goal.collectAllCoins === true;

    const startState = `${level.start.x},${level.start.y},${toDirIndex(level.start.direction)},0`;
    const dist = new Map<string, number>([[startState, 0]]);
    const queue = [{ x: level.start.x, y: level.start.y, d: toDirIndex(level.start.direction), m: 0 }];
    let head = 0;
    let best: number | null = null;

    while (head < queue.length) {
        const node = queue[head++];
        const isAtExit = grid[node.y][node.x] === 'exit';
        const hasAllCoins = !needAll || node.m === fullMask;

        if (isAtExit && hasAllCoins) {
            best = dist.get(`${node.x},${node.y},${node.d},${node.m}`) ?? 0;
            break;
        }

        const visit = (x: number, y: number, d: DirIndex, m: number, cost: number) => {
            if (x < 0 || x >= width || y < 0 || y >= height) return;
            if (grid[y][x] === 'wall') return;
            const key = `${x},${y},${d},${m}`;
            if (dist.has(key)) return;
            dist.set(key, cost);
            queue.push({ x, y, d, m });
        };

        // Повороты
        visit(node.x, node.y, ((node.d + 1) % 4) as DirIndex, node.m, (dist.get(`${node.x},${node.y},${node.d},${node.m}`) ?? 0) + 1);
        visit(node.x, node.y, ((node.d + 3) % 4) as DirIndex, node.m, (dist.get(`${node.x},${node.y},${node.d},${node.m}`) ?? 0) + 1);

        // Шаг вперёд
        const vector = DIR_VECTORS[node.d];
        visit(node.x + vector.dx, node.y + vector.dy, node.d, node.m, (dist.get(`${node.x},${node.y},${node.d},${node.m}`) ?? 0) + 1);

        // Взять монету в текущей клетке
        const coin = coinIndex.get(`${node.x},${node.y}`);
        if (coin !== undefined && (node.m & (1 << coin)) === 0) {
            visit(node.x, node.y, node.d, node.m | (1 << coin), (dist.get(`${node.x},${node.y},${node.d},${node.m}`) ?? 0) + 1);
        }
    }

    return best;
}

// Клетки, достижимые из старта (без учёта направлений)
function reachableCells(level: ILevel): Set<string> {
    const grid = level.grid;
    const height = grid.length;
    const width = grid[0].length;
    const visited = new Set<string>([`${level.start.x},${level.start.y}`]);
    const queue = [{ x: level.start.x, y: level.start.y }];
    let head = 0;

    while (head < queue.length) {
        const node = queue[head++];
        for (const vector of Object.values(DIR_VECTORS)) {
            const x = node.x + vector.dx;
            const y = node.y + vector.dy;
            if (x < 0 || x >= width || y < 0 || y >= height) continue;
            if (grid[y][x] === 'wall') continue;
            const key = `${x},${y}`;
            if (visited.has(key)) continue;
            visited.add(key);
            queue.push({ x, y });
        }
    }

    return visited;
}

export interface ILevelProblems {
    id: number;
    problems: string[];
}

/*
Проверка одного уровня:
структура сетки, старт, достижимость выхода и монет,
эталонное решение (победа + 3 звезды + parBlocks), обязательные команды.
*/
export function validateLevel(level: ILevel): string[] {
    const problems: string[] = [];
    const height = level.grid.length;
    const width = level.grid[0].length;

    if (height === 0 || width === 0) {
        return ['пустая сетка'];
    }

    // Прямоугольность
    for (let y = 0; y < height; y++) {
        if (level.grid[y].length !== width) {
            problems.push(`строка ${y} имеет длину ${level.grid[y].length}, ожидается ${width}`);
        }
    }
    if (problems.length > 0) return problems;

    // Старт
    const { x, y } = level.start;
    if (x < 0 || x >= width || y < 0 || y >= height) {
        problems.push('старт вне поля');
    } else {
        const startCell = level.grid[y][x];
        if (startCell === 'wall') problems.push('старт на стене');
        if (startCell === 'exit') problems.push('старт на выходе — мгновенная победа');
    }

    // Выход
    let exits = 0;
    let coins = 0;
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (level.grid[row][col] === 'exit') exits += 1;
            if (level.grid[row][col] === 'coin') coins += 1;
        }
    }
    if (exits !== 1) problems.push(`выходов на поле: ${exits}, ожидается 1`);

    // Достижимость
    const reachable = reachableCells(level);
    if (!reachable.has(level.goal.reachExit ? findExitKey(level) : `${x},${y}`)) {
        problems.push('выход недостижим из старта');
    }
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (level.grid[row][col] === 'coin' && !reachable.has(`${col},${row}`)) {
                problems.push(`монета (${col},${row}) недостижима`);
            }
        }
    }

    // Обязательные команды должны быть разрешены
    const required = level.goal.requiredCommands ?? [];
    for (const command of required) {
        if (!level.allowedCommands.includes(command)) {
            problems.push(`обязательная команда ${command} не входит в allowedCommands`);
        }
    }

    // Монеты обязательны — на поле они должны быть
    if (level.goal.collectAllCoins && coins === 0) {
        problems.push('collectAllCoins включён, но монет на поле нет');
    }

    // Эталонное решение
    const reference = REFERENCE_SOLUTIONS[level.id];
    if (!reference) {
        problems.push('нет эталонного решения');
    } else {
        const { steps, usedCommands } = execute(reference, level);
        const errorStep = steps.find((step) => step.event === 'error');
        if (errorStep) {
            problems.push(`эталонное решение падает: ${errorStep.error ?? 'unknown'}`);
        } else {
            const finalState = steps[steps.length - 1]?.state ?? level.start;
            const blocks = countBlocks(reference);
            const goal = checkGoal(level, finalState, { blockCount: blocks, usedCommands });
            if (!goal.success) {
                problems.push(`эталон не проходит цель: ${goal.failures.join(', ')}`);
            } else if (goal.stars < 3) {
                problems.push(`эталон получает ${goal.stars} звезды — parBlocks жёстче эталона (${blocks} блоков)`);
            }
        }
    }

    return problems;
}

function findExitKey(level: ILevel): string {
    for (let y = 0; y < level.grid.length; y++) {
        for (let x = 0; x < level.grid[y].length; x++) {
            if (level.grid[y][x] === 'exit') return `${x},${y}`;
        }
    }
    return '-1,-1';
}

// Проверить все уровни, вернуть список проблем по каждому
export function validateAllLevels(levels: ILevel[] = LEVELS): ILevelProblems[] {
    const result: ILevelProblems[] = [];
    for (const level of levels) {
        const problems = validateLevel(level);
        if (problems.length > 0) {
            result.push({ id: level.id, problems });
        }
    }
    return result;
}

/*
Dev-проверка контента при старте приложения.
В production-сборке не вызывается.
*/
export function runDevValidation(): void {
    const problems = validateAllLevels();
    if (problems.length > 0) {
        console.error('[Levels] Найдены проблемы контента:');
        for (const item of problems) {
            console.error(`  Уровень ${item.id}: ${item.problems.join('; ')}`);
        }
        return;
    }
    console.info(`[Levels] Все уровни (${LEVELS.length}) прошли проверку: эталонные решения дают 3 звезды.`);
}
