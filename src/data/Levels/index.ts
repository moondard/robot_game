import type { ILevel } from '../../interfaces/Level';

/*
Данные уровней.
25 уровней, 5 групп по 5
Группа 1 (1–5):   linear     — move, turn
Группа 2 (6–10):  collect    — + pick
Группа 3 (11–15): conditions — + if (wallAhead)
Группа 4 (16–20): loops      — + repeat
Группа 5 (21–25): linear     — все команды (финальный экзамен)
*/
export const LEVELS: ILevel[] = [
    // ========== ГРУППА 1: LINEAR (move, turn) ==========

    // 1.1: 3 шага вправо
    {
        id: 1,
        name: 'Первый шаг',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 3 },
        allowedCommands: ['move', 'turn'],
        hint: 'Три раза «Вперёд»',
    },

    // 1.2: поворот + шаги (Г-образный путь)
    {
        id: 2,
        name: 'Поворот',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty'],
            ['empty', 'wall', 'empty'],
            ['empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 5 },
        allowedCommands: ['move', 'turn'],
        hint: 'Вправо 2, вниз 2',
    },

    // 1.3: зигзаг
    {
        id: 3,
        name: 'Зигзаг',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 7 },
        allowedCommands: ['move', 'turn'],
        hint: 'Обойди стены: вправо, вниз, влево, вниз, вправо',
    },

    // 1.4: лабиринт с тупиком
    {
        id: 4,
        name: 'Лабиринт',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 10 },
        allowedCommands: ['move', 'turn'],
        hint: 'Иди вниз, потом вправо до конца, потом вниз',
    },

    // 1.5: длинный путь
    {
        id: 5,
        name: 'Долгая дорога',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 12 },
        allowedCommands: ['move', 'turn'],
        hint: 'Змейкой: вправо, вниз, влево, вниз, вправо, вниз, влево, вниз, вправо',
    },

    // ========== ГРУППА 2: COLLECT (+ pick) ==========

    // 2.1: одна монета на пути
    {
        id: 6,
        name: 'Первая монета',
        type: 'collect',
        grid: [
            ['empty', 'coin', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 4 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Вперёд, взять, вперёд, вперёд',
    },

    // 2.2: две монеты
    {
        id: 7,
        name: 'Две монеты',
        type: 'collect',
        grid: [
            ['empty', 'coin', 'empty', 'empty'],
            ['empty', 'wall', 'coin', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 7 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Собери обе монеты и дойди до выхода',
    },

    // 2.3: монеты в углах
    {
        id: 8,
        name: 'Углы',
        type: 'collect',
        grid: [
            ['coin', 'empty', 'empty', 'coin'],
            ['empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 2, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 12 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Собери монеты по углам, потом к выходу',
    },

    // 2.4: монеты за стенами
    {
        id: 9,
        name: 'За стенами',
        type: 'collect',
        grid: [
            ['empty', 'empty', 'coin', 'wall', 'coin'],
            ['wall', 'empty', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 14 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Обе монеты за стенами, но проход есть',
    },

    // 2.5: лабиринт с монетами
    {
        id: 10,
        name: 'Сокровищница',
        type: 'collect',
        grid: [
            ['coin', 'empty', 'coin', 'empty', 'exit'],
            ['wall', 'wall', 'wall', 'wall', 'empty'],
            ['coin', 'empty', 'empty', 'empty', 'coin'],
            ['empty', 'wall', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 20 },
        allowedCommands: ['move', 'turn', 'pick'],
        hint: 'Собери все 4 монеты — это долгий путь',
    },

    // ========== ГРУППА 3: CONDITIONS (+ if) ==========

    // 3.1: простая стена впереди
    {
        id: 11,
        name: 'Если стена',
        type: 'conditions',
        grid: [
            ['empty', 'wall', 'empty'],
            ['empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 5 },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Если стена — поверни вниз, потом вправо',
    },

    // 3.2: две стены
    {
        id: 12,
        name: 'Две стены',
        type: 'conditions',
        grid: [
            ['empty', 'wall', 'empty', 'wall', 'exit'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 7 },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Обходи стены, поворачивая вниз и вверх',
    },

    // 3.3: коридор с поворотами
    {
        id: 13,
        name: 'Коридор',
        type: 'conditions',
        grid: [
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 9 },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Используй «Если стена» для поворотов',
    },

    // 3.4: ветвление
    {
        id: 14,
        name: 'Развилка',
        type: 'conditions',
        grid: [
            ['empty', 'empty', 'wall', 'empty', 'empty'],
            ['wall', 'empty', 'wall', 'empty', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 11 },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Найди путь через центр',
    },

    // 3.5: сложный лабиринт
    {
        id: 15,
        name: 'Лабиринт условий',
        type: 'conditions',
        grid: [
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 14 },
        allowedCommands: ['move', 'turn', 'if'],
        hint: 'Спустись вниз, потом вправо',
    },

    // ========== ГРУППА 4: LOOPS (+ repeat) ==========

    // 4.1: повтор шагов
    {
        id: 16,
        name: 'Повтори 3 раза',
        type: 'loops',
        grid: [
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 2 },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори «Вперёд» 3 раза — это 2 блока вместо 3',
    },

    // 4.2: повтор с поворотом
    {
        id: 17,
        name: 'Квадрат',
        type: 'loops',
        grid: [
            ['empty', 'empty', 'empty'],
            ['empty', 'wall', 'empty'],
            ['empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 4 },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори «Вперёд + Направо» 2 раза, потом вниз',
    },

    // 4.3: длинный коридор
    {
        id: 18,
        name: 'Коридор',
        type: 'loops',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 2 },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повтори «Вперёд» 5 раз',
    },

    // 4.4: змейка с циклом
    {
        id: 19,
        name: 'Змейка',
        type: 'loops',
        grid: [
            ['empty', 'empty', 'empty', 'empty'],
            ['wall', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 10 },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Повторяй «Вперёд×3, вниз, Направо×2, вниз»',
    },

    // 4.5: лабиринт с циклами
    {
        id: 20,
        name: 'Циклический лабиринт',
        type: 'loops',
        grid: [
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, maxCommands: 12 },
        allowedCommands: ['move', 'turn', 'repeat'],
        hint: 'Используй циклы для длинных участков',
    },

    // ========== ГРУППА 5: ФИНАЛЬНЫЙ ЭКЗАМЕН (все команды) ==========

    // 5.1: комбинация поворотов и монет
    {
        id: 21,
        name: 'Экзамен 1',
        type: 'linear',
        grid: [
            ['empty', 'coin', 'empty', 'wall', 'exit'],
            ['wall', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 12 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Собери монету и дойди до выхода',
    },

    // 5.2: несколько монет + условия
    {
        id: 22,
        name: 'Экзамен 2',
        type: 'linear',
        grid: [
            ['coin', 'empty', 'wall', 'coin', 'exit'],
            ['empty', 'wall', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 15 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Две монеты по краям',
    },

    // 5.3: циклы + монеты
    {
        id: 23,
        name: 'Экзамен 3',
        type: 'linear',
        grid: [
            ['empty', 'empty', 'empty', 'empty', 'coin'],
            ['wall', 'wall', 'wall', 'empty', 'empty'],
            ['coin', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 20 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Собери монеты, используй циклы',
    },

    // 5.4: сложный лабиринт
    {
        id: 24,
        name: 'Экзамен 4',
        type: 'linear',
        grid: [
            ['empty', 'wall', 'empty', 'empty', 'coin'],
            ['empty', 'wall', 'empty', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'wall', 'empty'],
            ['wall', 'wall', 'wall', 'wall', 'empty'],
            ['coin', 'empty', 'empty', 'empty', 'exit'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 22 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Долгий путь с двумя монетами',
    },

    // 5.5: финальный вызов
    {
        id: 25,
        name: 'Финальный вызов',
        type: 'linear',
        grid: [
            ['coin', 'empty', 'wall', 'empty', 'coin', 'exit'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'empty'],
            ['empty', 'empty', 'empty', 'empty', 'empty', 'empty'],
            ['empty', 'wall', 'wall', 'wall', 'wall', 'wall'],
            ['empty', 'empty', 'empty', 'empty', 'empty', 'empty'],
        ],
        start: { x: 0, y: 0, direction: 'right', coins: 0 },
        goal: { robotAtExit: true, allCoinsCollected: true, maxCommands: 25 },
        allowedCommands: ['move', 'turn', 'pick', 'repeat', 'if'],
        hint: 'Собери всё и дойди до выхода — это финал',
    },
];