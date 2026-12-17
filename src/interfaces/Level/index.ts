// Глава: смысловая группа уровней на карте
export type Chapter = 'basics' | 'collect' | 'conditions' | 'loops' | 'exam';

// Тип задания внутри уровня
export type Objective = 'reach-exit' | 'collect-all' | 'use-if' | 'use-repeat' | 'mixed';

export type LevelStatus = 'locked' | 'available' | 'completed';

export type Direction = 'up' | 'right' | 'down' | 'left';

export type CellType = 'empty' | 'wall' | 'coin' | 'exit';

export type AllowedCommand = 'move' | 'turn' | 'pick' | 'repeat' | 'if';

export type Command =
    | { type: 'move'; id: string }
    | { type: 'turn'; direction: 'left' | 'right'; id: string }
    | { type: 'pick'; id: string }
    | { type: 'repeat'; times: number; body: Command[]; id: string }
    | { type: 'if'; condition: 'wallAhead'; then: Command[]; id: string };

// Цель уровня: всё, кроме reachExit — опционально
export interface ILevelGoal {
    reachExit: boolean;
    collectAllCoins?: boolean;
    // Лимит блоков для 3 звёзд (рекурсивный подсчёт, включая тела repeat/if)
    parBlocks: number;
    // Команды, без которых уровень нельзя пройти (для тематических глав)
    requiredCommands?: AllowedCommand[];
}

export interface ILevel {
    id: number;
    name: string;
    chapter: Chapter;
    objective: Objective;
    grid: CellType[][];
    start: IRobotState;
    goal: ILevelGoal;
    allowedCommands: AllowedCommand[];
    hint?: string;
}

export interface ILevelProgress {
    id: number;
    name: string;
    chapter: Chapter;
    status: LevelStatus;
    stars: number;
}

export interface IRobotState {
    x: number;
    y: number;
    direction: Direction;
    coins: number;
}

/*
Структурированное описание шага выполнения.
Движок не знает русских текстов — UI локализует по note.kind.
blocked.absorbed — столкновение поглощено амортизатором, робот остался на месте.
*/
export type IStepNote =
    | { kind: 'move'; from: { x: number; y: number }; to: { x: number; y: number } }
    | { kind: 'blocked'; at: { x: number; y: number }; absorbed?: boolean }
    | { kind: 'turn'; from: Direction; to: Direction }
    | { kind: 'pick'; collected: boolean }
    | { kind: 'repeat-iteration'; index: number; total: number }
    | { kind: 'if-check'; result: boolean }
    | { kind: 'exit' }
    | { kind: 'limit' };

/*
Опции запуска: эффекты магазина, подключаемые к движку.
wallInsurance — амортизатор: первое столкновение со стеной за запуск
не завершает программу.
*/
export interface IExecutionOptions {
    wallInsurance?: boolean;
}

export type ExecutionEvent = 'enter' | 'state' | 'exit' | 'error';

export type ExecutionError = 'wall' | 'limit';

/*
Один шаг трассировки выполнения.
path — вся цепочка активных блоков от корня до текущего:
подсветка в отладчике строится по нему.
*/
export interface IExecutionStep {
    state: IRobotState;
    grid: CellType[][];
    blockId: string;
    path: string[];
    event: ExecutionEvent;
    note?: IStepNote;
    error?: ExecutionError;
}

export interface IExecutionResult {
    steps: IExecutionStep[];
    // Команды, реально выполненные во время прогона
    usedCommands: AllowedCommand[];
}

export type GoalFailure = 'exit' | 'coins' | 'required';

export interface IGoalResult {
    success: boolean;
    stars: number;
    failures: GoalFailure[];
}

// Параметры для проверки цели: блоки и реально использованные команды
export interface IGoalParams {
    blockCount: number;
    usedCommands: AllowedCommand[];
}
