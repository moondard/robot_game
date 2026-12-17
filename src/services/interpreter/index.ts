import type {
    AllowedCommand,
    CellType,
    Command,
    Direction,
    ExecutionError,
    ExecutionEvent,
    GoalFailure,
    IExecutionOptions,
    IExecutionResult,
    IExecutionStep,
    IGoalParams,
    IGoalResult,
    ILevel,
    IRobotState,
    IStepNote,
} from '../../interfaces/Level';

// Технический лимит событий выполнения: защита от зависания
const MAX_EVENTS = 2000;

// Поворот направления на 90°
function rotate(dir: Direction, turn: 'left' | 'right'): Direction {
    const order: Direction[] = ['up', 'right', 'down', 'left'];
    const idx = order.indexOf(dir);
    const next = turn === 'right' ? (idx + 1) % 4 : (idx + 3) % 4;
    return order[next];
}

// Следующая позиция по направлению
function getNext(pos: { x: number; y: number }, dir: Direction) {
    switch (dir) {
        case 'up': return { x: pos.x, y: pos.y - 1 };
        case 'right': return { x: pos.x + 1, y: pos.y };
        case 'down': return { x: pos.x, y: pos.y + 1 };
        case 'left': return { x: pos.x - 1, y: pos.y };
    }
}

// Проверка: стена ли впереди (граница поля считается стеной)
function isWallAhead(state: IRobotState, grid: CellType[][]): boolean {
    const next = getNext(state, state.direction);
    if (next.y < 0 || next.y >= grid.length) return true;
    if (next.x < 0 || next.x >= grid[0].length) return true;
    return grid[next.y][next.x] === 'wall';
}

/*
Выполнить программу и вернуть трассировку.

Каждый шаг — событие с состоянием робота, сеткой и путём активных блоков
(path: от корня программы до текущего блока). Управляющие блоки
(repeat/if) порождают события enter/exit, поэтому видны в отладчике.

Амортизатор (options.wallInsurance): первое столкновение со стеной за запуск
поглощается — робот остаётся на месте, программа продолжает выполняться.

Ошибки: стена впереди или превышение лимита событий — выполнение останавливается.
*/
export function execute(
    program: Command[],
    level: ILevel,
    options: IExecutionOptions = {},
): IExecutionResult {
    const steps: IExecutionStep[] = [];
    const usedCommands = new Set<AllowedCommand>();

    let state: IRobotState = { ...level.start };
    let grid: CellType[][] = level.grid.map((row) => [...row]);
    let eventCount = 0;
    let wallInsuranceUsed = false;

    const snapshot = () => grid.map((row) => [...row]);

    const push = (event: ExecutionEvent, blockId: string, path: string[], note?: IStepNote, error?: ExecutionError) => {
        eventCount += 1;
        steps.push({
            state: { ...state },
            grid: snapshot(),
            blockId,
            path: [...path],
            event,
            note,
            error,
        });
    };

    // Рекурсивное выполнение списка команд. false — выполнение остановлено
    function run(commands: Command[], path: string[]): boolean {
        for (const cmd of commands) {
            if (eventCount >= MAX_EVENTS) {
                push('error', cmd.id, [...path, cmd.id], { kind: 'limit' }, 'limit');
                return false;
            }

            switch (cmd.type) {
                case 'move': {
                    if (isWallAhead(state, grid)) {
                        // Амортизатор: первое столкновение за запуск не завершает программу
                        if (options.wallInsurance && !wallInsuranceUsed) {
                            wallInsuranceUsed = true;
                            push(
                                'state',
                                cmd.id,
                                [...path, cmd.id],
                                { kind: 'blocked', at: { x: state.x, y: state.y }, absorbed: true },
                            );
                            break;
                        }
                        push('error', cmd.id, [...path, cmd.id], { kind: 'blocked', at: { x: state.x, y: state.y } }, 'wall');
                        return false;
                    }
                    usedCommands.add('move');
                    const from = { x: state.x, y: state.y };
                    const next = getNext(state, state.direction);
                    state = { ...state, x: next.x, y: next.y };
                    push('state', cmd.id, [...path, cmd.id], { kind: 'move', from, to: { x: next.x, y: next.y } });
                    break;
                }

                case 'turn': {
                    usedCommands.add('turn');
                    const from = state.direction;
                    const to = rotate(state.direction, cmd.direction);
                    state = { ...state, direction: to };
                    push('state', cmd.id, [...path, cmd.id], { kind: 'turn', from, to });
                    break;
                }

                case 'pick': {
                    usedCommands.add('pick');
                    const collected = grid[state.y]?.[state.x] === 'coin';
                    if (collected) {
                        state = { ...state, coins: state.coins + 1 };
                        grid = grid.map((row, y) =>
                            row.map((cell, x) => (y === state.y && x === state.x ? 'empty' : cell)),
                        );
                    }
                    push('state', cmd.id, [...path, cmd.id], { kind: 'pick', collected });
                    break;
                }

                case 'repeat': {
                    const times = Math.max(1, Math.min(10, Math.round(cmd.times)));
                    const bodyPath = [...path, cmd.id];
                    let bodyRan = false;

                    for (let i = 1; i <= times; i++) {
                        if (eventCount >= MAX_EVENTS) {
                            push('error', cmd.id, bodyPath, { kind: 'limit' }, 'limit');
                            return false;
                        }
                        push('enter', cmd.id, bodyPath, { kind: 'repeat-iteration', index: i, total: times });
                        if (cmd.body.length === 0) continue;
                        bodyRan = true;
                        if (!run(cmd.body, bodyPath)) return false;
                    }

                    if (bodyRan) usedCommands.add('repeat');
                    push('exit', cmd.id, path, { kind: 'exit' });
                    break;
                }

                case 'if': {
                    const result = cmd.condition === 'wallAhead' && isWallAhead(state, grid);
                    const bodyPath = [...path, cmd.id];
                    push('enter', cmd.id, bodyPath, { kind: 'if-check', result });
                    if (result && cmd.then.length > 0) {
                        usedCommands.add('if');
                        if (!run(cmd.then, bodyPath)) return false;
                    }
                    push('exit', cmd.id, path, { kind: 'exit' });
                    break;
                }
            }

            if (eventCount >= MAX_EVENTS) {
                push('error', cmd.id, [...path, cmd.id], { kind: 'limit' }, 'limit');
                return false;
            }
        }
        return true;
    }

    run(program, []);

    return { steps, usedCommands: [...usedCommands] };
}

/*
Проверка цели уровня и расчёт звёзд.

Победа: выход + все монеты (если требуются) + обязательные команды.
Звёзды: 3 — blockCount <= parBlocks, 2 — в пределах допуска, 1 — победа с перерасходом.
*/
export function checkGoal(
    level: ILevel,
    finalState: IRobotState,
    params: IGoalParams,
): IGoalResult {
    const failures: GoalFailure[] = [];

    const atExit = level.grid[finalState.y]?.[finalState.x] === 'exit';
    if (level.goal.reachExit && !atExit) failures.push('exit');

    if (level.goal.collectAllCoins && finalState.coins < countCoins(level.grid)) {
        failures.push('coins');
    }

    const required = level.goal.requiredCommands ?? [];
    const used = new Set(params.usedCommands);
    const missing = required.filter((command) => !used.has(command));
    if (missing.length > 0) failures.push('required');

    if (failures.length > 0) {
        return { success: false, stars: 0, failures };
    }

    const par = level.goal.parBlocks;
    const tolerance = par + Math.max(2, Math.ceil(par * 0.25));

    let stars = 1;
    if (params.blockCount <= par) stars = 3;
    else if (params.blockCount <= tolerance) stars = 2;

    return { success: true, stars, failures: [] };
}

// Подсчёт монет на исходной сетке уровня
function countCoins(grid: CellType[][]): number {
    let count = 0;
    for (const row of grid) {
        for (const cell of row) {
            if (cell === 'coin') count++;
        }
    }
    return count;
}
