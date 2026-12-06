import type { ILevel } from '../../interfaces/Level';

/*
Данные уровней: 5 глав по 5 уровней.

Глава 1 (1–5):   basics     — move, turn: базовое движение
Глава 2 (6–10):  collect    — + pick, монеты обязательны для победы
Глава 3 (11–15): conditions — + if, обязательная команда
Глава 4 (16–20): loops      — + repeat, обязательная команда
Глава 5 (21–25): exam       — все команды, финальный экзамен

parBlocks — рекурсивный подсчёт блоков (тело repeat/if считается один раз).
Все пороги проверены эталонными решениями (см. ./solutions и services/levels/validate).
*/
export const LEVELS: ILevel[] = [
    // ========== ГЛАВА 1: BASICS (move, turn) ==========

    // 1.1: 3 шага вправо
    {
        id: 1,
        name: 'Первый шаг',
        chapter: 'basics',
        objective: 'reach-exit',
        grid: [
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 3 },
        allowedCommands: ['move', 'turn'],
        hint: 'Три раза «Вперёд»',
    },

    // 1.2: поворот + шаги (Г-образный путь)
    {
        id: 2,
        name: 'Поворот',
        chapter: 'basics',
        objective: 'reach-exit',
        grid: [
            ['empty', 'empty', 'empty'],
            ['empty', 'wall', 'empty'],
            ['empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 5 },
        allowedCommands: ['move', 'turn'],
        hint: 'Вправо 2, затем вниз 2',
    },

    // 1.3: обход стены
    {
        id: 3,
        name: 'Обход',
        chapter: 'basics',
        objective: 'reach-exit',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 6 },
        allowedCommands: ['move', 'turn'],
        hint: 'Вправо 3, затем вниз 2',
    },

    // 1.4: лабиринт с тупиком
    {
        id: 4,
        name: 'Лабиринт',
        chapter: 'basics',
        objective: 'reach-exit',
        grid: [
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 10 },
        allowedCommands: ['move', 'turn'],
        hint: 'Вперёд 2, вниз 2, вправо 2, вниз',
    },

    // 1.5: змейка по спирали
    {
        id: 5,
        name: 'Долгая дорога',
        chapter: 'basics',
        objective: 'reach-exit',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty'],
            ['exit', 'wall', 'wall', 'wall'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 12 },
        allowedCommands: ['move', 'turn'],
        hint: 'Вправо 3, вниз 2, влево 3, вниз',
    },

    // ========== ГЛАВА 2: COLLECT (+ pick) ==========

    // 2.1: одна монета на пути
    {
        id: 6,
        name: 'Первая монета',
        chapter: 'collect',
        objective: 'collect-all',
        grid: [
            ['empty', 'coin', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 4 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Вперёд, взять, вперёд, вперёд',
    },

    // 2.2: две монеты
    {
        id: 7,
        name: 'Две монеты',
        chapter: 'collect',
        objective: 'collect-all',
        grid: [
            ['empty', 'coin', 'empty', 'empty'],
            ['empty', 'wall', 'coin', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 8 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Собери обе монеты и дойди до выхода',
    },

    // 2.3: монеты в углах
    {
        id: 8,
        name: 'Углы',
        chapter: 'collect',
        objective: 'collect-all',
        grid: [
            ['coin', 'empty', 'empty', 'coin'],
            ['empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 2, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 12 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Вверх 2, взять, вправо 3, взять, вниз 2',
    },

    // 2.4: монеты за стенами
    {
        id: 9,
        name: 'За стенами',
        chapter: 'collect',
        objective: 'collect-all',
        grid: [
            ['empty', 'coin', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'empty'],
            ['exit', 'empty', 'coin', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 12 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Вправо 3, вниз 2, влево до выхода; собирай монеты',
    },

    // 2.5: сокровищница — 4 монеты
    {
        id: 10,
        name: 'Сокровищница',
        chapter: 'collect',
        objective: 'collect-all',
        grid: [
            ['empty', 'coin', 'empty', 'coin'],
            ['wall', 'wall', 'wall', 'coin'],
            ['exit', 'empty', 'coin', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 14 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Вправо 3, вниз 2, влево 3, собирая монеты',
    },

    // ========== ГЛАВА 3: CONDITIONS (+ if) ==========

    // 3.1: стена сразу впереди
    {
        id: 11,
        name: 'Если стена',
        chapter: 'conditions',
        objective: 'use-if',
        grid: [
            ['empty', 'wall', 'empty'],
            ['empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 6, requiredCommands: ['if'] },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Если стена — направо, потом вниз и вправо',
    },

    // 3.2: две стены на пути
    {
        id: 12,
        name: 'Две стены',
        chapter: 'conditions',
        objective: 'use-if',
        grid: [
            ['empty', 'wall', 'empty', 'wall', 'exit'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 10, requiredCommands: ['if'] },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Если стена — вниз, потом вправо до конца, потом вверх',
    },

    // 3.3: коридор с поворотом
    {
        id: 13,
        name: 'Коридор',
        chapter: 'conditions',
        objective: 'use-if',
        grid: [
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 9, requiredCommands: ['if'] },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Дойди до стены, используй «Если» и спустись',
    },

    // 3.4: ветвление
    {
        id: 14,
        name: 'Развилка',
        chapter: 'conditions',
        objective: 'use-if',
        grid: [
            ['empty', 'empty', 'wall', 'empty', 'empty'],
            ['wall', 'empty', 'wall', 'empty', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 9, requiredCommands: ['if'] },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Перед стеной поверни вниз, потом иди вправо',
    },

    // 3.5: сложный лабиринт
    {
        id: 15,
        name: 'Лабиринт условий',
        chapter: 'conditions',
        objective: 'use-if',
        grid: [
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 11, requiredCommands: ['if'] },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Если стена — вниз, потом вправо до конца, потом вниз',
    },

    // ========== ГЛАВА 4: LOOPS (+ repeat) ==========

    // 4.1: повтор шагов
    {
        id: 16,
        name: 'Повтори 3 раза',
        chapter: 'loops',
        objective: 'use-repeat',
        grid: [
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 2, requiredCommands: ['repeat'] },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори «Вперёд» 3 раза — это 2 блока вместо 3',
    },

    // 4.2: П-образный обход стены
    {
        id: 17,
        name: 'Квадрат',
        chapter: 'loops',
        objective: 'use-repeat',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'empty'],
            ['wall', 'wall', 'wall', 'empty'],
            ['exit', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 5, requiredCommands: ['repeat'] },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори 3 раза: вперёд 3, направо',
    },

    // 4.3: длинный коридор
    {
        id: 18,
        name: 'Прямая',
        chapter: 'loops',
        objective: 'use-repeat',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 2, requiredCommands: ['repeat'] },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори «Вперёд» 5 раз',
    },

    // 4.4: ступени с циклом
    {
        id: 19,
        name: 'Ступени',
        chapter: 'loops',
        objective: 'use-repeat',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'wall', 'wall', 'wall'],
            ['wall', 'wall', 'wall', 'empty', 'wall', 'wall', 'wall'],
            ['wall', 'wall', 'wall', 'empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 8, requiredCommands: ['repeat'] },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори 2 раза: вперёд 3, направо, вперёд 2, налево',
    },

    // 4.5: вложенные циклы
    {
        id: 20,
        name: 'Двойной цикл',
        chapter: 'loops',
        objective: 'use-repeat',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, parBlocks: 4, requiredCommands: ['repeat'] },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Вложи цикл в цикл: 2 раза [3 «Вперёд» и направо]',
    },

    // ========== ГЛАВА 5: ФИНАЛЬНЫЙ ЭКЗАМЕН (все команды) ==========

    // 5.1: монета + обход стен
    {
        id: 21,
        name: 'Экзамен 1',
        chapter: 'exam',
        objective: 'mixed',
        grid: [
            ['empty', 'coin', 'empty', 'wall', 'exit'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 12 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Собери монету и дойди до выхода',
    },

    // 5.2: две монеты за стеной
    {
        id: 22,
        name: 'Экзамен 2',
        chapter: 'exam',
        objective: 'mixed',
        grid: [
            ['empty', 'coin', 'wall', 'exit', 'coin'],
            ['empty', 'empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 15 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Две монеты: одна на пути, вторая за стеной',
    },

    // 5.3: длинная змейка + 2 монеты
    {
        id: 23,
        name: 'Экзамен 3',
        chapter: 'exam',
        objective: 'mixed',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'coin'],
            ['wall', 'wall', 'wall', 'empty', 'empty'],
            ['coin', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 16 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Собери монеты и используй циклы для длинных участков',
    },

    // 5.4: лабиринт с обходом
    {
        id: 24,
        name: 'Экзамен 4',
        chapter: 'exam',
        objective: 'mixed',
        grid: [
            ['empty', 'wall', 'empty', 'empty', 'coin'],
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'empty'],
            ['exit', 'empty', 'empty', 'empty', 'coin'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { reachExit: true, collectAllCoins: true, parBlocks: 20 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Долгий путь с двумя монетами',
    },

    // 5.5: финальный вызов — if + repeat + монеты
    {
        id: 25,
        name: 'Финальный вызов',
        chapter: 'exam',
        objective: 'mixed',
        grid: [
            ['empty', 'wall', 'empty', 'empty', 'exit'],
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['coin', 'empty', 'coin', 'empty', 'coin'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: {
            reachExit: true,
            collectAllCoins: true,
            parBlocks: 13,
            requiredCommands: ['if', 'repeat'],
        },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Используй «Если» и циклы: собери все монеты и дойди до выхода',
    },
];
