import type { AllowedCommand, Command } from '../../interfaces/Level';

// Технические лимиты программы
export const MAX_DEPTH = 10;
export const MAX_BLOCKS = 200;

// Куда именно упал блок при перетаскивании
export type ProgramZone =
    | 'root'
    | { kind: 'repeat-body'; id: string }
    | { kind: 'if-then'; id: string };

/*
Рекурсивный подсчёт блоков программы.
Тело repeat/if считается один раз (не умножается на times):
именно по этому числу считаются звёзды.
*/
export function countBlocks(commands: Command[]): number {
    let count = 0;
    for (const cmd of commands) {
        count += 1;
        if (cmd.type === 'repeat') count += countBlocks(cmd.body);
        if (cmd.type === 'if') count += countBlocks(cmd.then);
    }
    return count;
}

// Какие типы команд встречаются в программе (для requiredCommands в UI)
export function collectCommandTypes(commands: Command[], acc: Set<AllowedCommand> = new Set()): AllowedCommand[] {
    for (const cmd of commands) {
        acc.add(cmd.type);
        if (cmd.type === 'repeat') collectCommandTypes(cmd.body, acc);
        if (cmd.type === 'if') collectCommandTypes(cmd.then, acc);
    }
    return [...acc];
}

// Удалить команду по id на любой глубине вложенности
export function removeCommandById(program: Command[], id: string): Command[] {
    return program
        .filter((cmd) => cmd.id !== id)
        .map((cmd) => {
            if (cmd.type === 'repeat') return { ...cmd, body: removeCommandById(cmd.body, id) };
            if (cmd.type === 'if') return { ...cmd, then: removeCommandById(cmd.then, id) };
            return cmd;
        });
}

// Добавить команду в конец зоны (корень программы или тело блока)
export function appendToZone(program: Command[], zone: ProgramZone, cmd: Command): Command[] {
    if (zone === 'root') return [...program, cmd];

    return program.map((c) => {
        if (zone.kind === 'repeat-body' && c.type === 'repeat' && c.id === zone.id) {
            return { ...c, body: [...c.body, cmd] };
        }
        if (zone.kind === 'if-then' && c.type === 'if' && c.id === zone.id) {
            return { ...c, then: [...c.then, cmd] };
        }
        if (c.type === 'repeat') return { ...c, body: appendToZone(c.body, zone, cmd) };
        if (c.type === 'if') return { ...c, then: appendToZone(c.then, zone, cmd) };
        return c;
    });
}

// Вставить команду перед указанной (drag&drop на конкретный блок).
// Рекурсия возвращает исходный массив, если вставки не было — по ссылке отличаем «не изменилось».
export function insertBeforeCommand(program: Command[], targetId: string, cmd: Command): Command[] {
    const result: Command[] = [];
    let changed = false;

    for (const c of program) {
        if (!changed && c.id === targetId) {
            result.push(cmd);
            changed = true;
        }
        if (c.type === 'repeat') {
            const body = insertBeforeCommand(c.body, targetId, cmd);
            if (body !== c.body) changed = true;
            result.push({ ...c, body });
        } else if (c.type === 'if') {
            const then = insertBeforeCommand(c.then, targetId, cmd);
            if (then !== c.then) changed = true;
            result.push({ ...c, then });
        } else {
            result.push(c);
        }
    }

    // Цель не найдена — не меняем программу
    return changed ? result : program;
}

// Изменить количество повторений у repeat (с клампом 1..10)
export const MIN_REPEAT = 1;
export const MAX_REPEAT = 10;

export function setRepeatTimes(program: Command[], id: string, times: number): Command[] {
    const clamped = Math.max(MIN_REPEAT, Math.min(MAX_REPEAT, Math.round(times)));
    return program.map((c) => {
        if (c.type === 'repeat' && c.id === id) return { ...c, times: clamped };
        if (c.type === 'repeat') return { ...c, body: setRepeatTimes(c.body, id, times) };
        if (c.type === 'if') return { ...c, then: setRepeatTimes(c.then, id, times) };
        return c;
    });
}

// Проблемы валидации программы
export type ProgramIssue =
    | { code: 'empty' }
    | { code: 'disallowed'; command: AllowedCommand }
    | { code: 'empty-body'; blockType: 'repeat' | 'if' }
    | { code: 'too-deep' }
    | { code: 'too-many-blocks' };

export interface IProgramValidation {
    ok: boolean;
    issues: ProgramIssue[];
}

/*
Валидация программы перед запуском.
Пустые тела запрещены всегда: блок без тела при запуске всё равно ничего не делает.
*/
export function validateProgram(program: Command[], allowedCommands: AllowedCommand[]): IProgramValidation {
    const issues: ProgramIssue[] = [];

    if (program.length === 0) {
        return { ok: false, issues: [{ code: 'empty' }] };
    }

    const walk = (commands: Command[], depth: number) => {
        for (const cmd of commands) {
            if (!allowedCommands.includes(cmd.type)) {
                issues.push({ code: 'disallowed', command: cmd.type });
            }
            if (depth > MAX_DEPTH) {
                issues.push({ code: 'too-deep' });
            }
            if (cmd.type === 'repeat') {
                if (cmd.body.length === 0) issues.push({ code: 'empty-body', blockType: 'repeat' });
                walk(cmd.body, depth + 1);
            }
            if (cmd.type === 'if') {
                if (cmd.then.length === 0) issues.push({ code: 'empty-body', blockType: 'if' });
                walk(cmd.then, depth + 1);
            }
        }
    };

    walk(program, 1);

    if (countBlocks(program) > MAX_BLOCKS) {
        issues.push({ code: 'too-many-blocks' });
    }

    return { ok: issues.length === 0, issues };
}
