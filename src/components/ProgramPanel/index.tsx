import { useCallback, useEffect, useRef, type RefObject } from 'react';

import { useDroppable } from '@dnd-kit/core';

import type { Command } from '../../interfaces/Level';

import { countBlocks } from '../../services/program';

import './styles.scss';

interface IProgramPanelProps {
    program: Command[];
    // Вся активная цепочка блоков: repeat → if → move
    activePath: string[];
    isRunning: boolean;
    onRemove: (id: string) => void;
    onTimesChange: (id: string, times: number) => void;
}

interface ICommandNodeProps {
    cmd: Command;
    index: number;
    depth: number;
    activePath: string[];
    isRunning: boolean;
    onRemove: (id: string) => void;
    onTimesChange: (id: string, times: number) => void;
}

interface ICommandListProps {
    zoneId: string;
    commands: Command[];
    depth: number;
    emptyText: string;
    activePath: string[];
    isRunning: boolean;
    onRemove: (id: string) => void;
    onTimesChange: (id: string, times: number) => void;
    // Корневому списку нужен ref для автопрокрутки; вложенным не передаётся
    scrollRef?: RefObject<HTMLDivElement | null>;
}

const COMMAND_LABELS: Record<string, string> = {
    move: '➡️ Вперёд',
    pick: '✋ Взять',
};

function getCommandLabel(cmd: Command): string {
    if (cmd.type === 'turn') {
        return cmd.direction === 'left' ? '🔄 Налево' : '🔄 Направо';
    }
    if (cmd.type === 'repeat') return '🔁 Повторить';
    if (cmd.type === 'if') return '❓ Если стена впереди — то:';
    return COMMAND_LABELS[cmd.type] ?? cmd.type;
}

/*
Список команд + drop-зона.
zoneId: 'program-root' для корня, 'body-<id>' для тела repeat, 'then-<id>' для тела if.
role="group" — drop-зоны видны в accessibility-дереве.
*/
function CommandList({
    zoneId,
    commands,
    depth,
    emptyText,
    activePath,
    isRunning,
    onRemove,
    onTimesChange,
    scrollRef,
}: ICommandListProps) {
    const { setNodeRef, isOver } = useDroppable({ id: zoneId });
    const zoneLabel = zoneId === 'program-root'
        ? 'Программа'
        : zoneId.startsWith('body-')
            ? 'Тело цикла'
            : 'Тело условия';

    // Объединить drop-реф dnd-kit с ref автопрокрутки корневого списка
    const setListRef = useCallback((node: HTMLDivElement | null) => {
        setNodeRef(node);
        if (scrollRef) scrollRef.current = node;
    }, [setNodeRef, scrollRef]);

    const classes = [
        'program-panel__slots',
        isOver ? 'program-panel__slots--over' : '',
        depth > 0 ? 'program-panel__slots--nested' : '',
    ].filter(Boolean).join(' ');

    return (
        <div
            ref={setListRef}
            role="group"
            aria-label={zoneLabel}
            className={classes}
        >
            {commands.length === 0 && (
                <div className="program-panel__empty">{emptyText}</div>
            )}
            {commands.map((cmd, index) => (
                <CommandNode
                    key={cmd.id}
                    cmd={cmd}
                    index={index}
                    depth={depth}
                    activePath={activePath}
                    isRunning={isRunning}
                    onRemove={onRemove}
                    onTimesChange={onTimesChange}
                />
            ))}
        </div>
    );
}

/*
Один блок программы.
Заголовок блока — drop-зона для вставки «перед этим блоком»,
тело repeat/if — вложенная drop-зона.
*/
function CommandNode({
    cmd,
    index,
    depth,
    activePath,
    isRunning,
    onRemove,
    onTimesChange,
}: ICommandNodeProps) {
    const { setNodeRef, isOver } = useDroppable({ id: `item-${cmd.id}` });
    const isActive = activePath.includes(cmd.id);

    const itemClasses = [
        'program-panel__item',
        isActive ? 'program-panel__item--active' : '',
        isOver ? 'program-panel__item--insert' : '',
    ].filter(Boolean).join(' ');

    const header = (
        <div ref={setNodeRef} className={itemClasses}>
            <span className="program-panel__index">{index + 1}</span>
            <span className="program-panel__label">
                {getCommandLabel(cmd)}
                {cmd.type === 'repeat' && (
                    <span className="program-panel__times">× {cmd.times}</span>
                )}
            </span>
            {cmd.type === 'repeat' && (
                <span className="program-panel__stepper">
                    <button
                        className="program-panel__step-btn"
                        onClick={() => onTimesChange(cmd.id, cmd.times - 1)}
                        disabled={isRunning || cmd.times <= 1}
                        aria-label="Меньше повторений"
                    >
                        −
                    </button>
                    <button
                        className="program-panel__step-btn"
                        onClick={() => onTimesChange(cmd.id, cmd.times + 1)}
                        disabled={isRunning || cmd.times >= 10}
                        aria-label="Больше повторений"
                    >
                        +
                    </button>
                </span>
            )}
            {!isRunning && (
                <button
                    className="program-panel__remove"
                    onClick={() => onRemove(cmd.id)}
                    aria-label="Удалить блок"
                >
                    ×
                </button>
            )}
        </div>
    );

    const body = cmd.type === 'repeat' ? (
        <CommandList
            zoneId={`body-${cmd.id}`}
            commands={cmd.body}
            depth={depth + 1}
            emptyText="Перетащи блоки в цикл"
            activePath={activePath}
            isRunning={isRunning}
            onRemove={onRemove}
            onTimesChange={onTimesChange}
        />
    ) : cmd.type === 'if' ? (
        <CommandList
            zoneId={`then-${cmd.id}`}
            commands={cmd.then}
            depth={depth + 1}
            emptyText="Перетащи блоки в условие"
            activePath={activePath}
            isRunning={isRunning}
            onRemove={onRemove}
            onTimesChange={onTimesChange}
        />
    ) : null;

    return (
        <div className="program-panel__node">
            {header}
            {body}
        </div>
    );
}

/*
Панель программы: рекурсивное дерево команд.
Поддерживает вложенность repeat/if на любую глубину.
*/
export function ProgramPanel({
    program,
    activePath,
    isRunning,
    onRemove,
    onTimesChange,
}: IProgramPanelProps) {
    // Корневой список прокручивается, когда блоков больше 7
    const scrollRef = useRef<HTMLDivElement>(null);
    const blockCount = countBlocks(program);
    const prevBlockCount = useRef(blockCount);

    // Автопрокрутка вниз при добавлении блоков: новый блок всегда виден.
    // Удаление и смена числа повторений список не двигают.
    useEffect(() => {
        const grew = blockCount > prevBlockCount.current;
        prevBlockCount.current = blockCount;
        const node = scrollRef.current;
        if (!grew || !node) return;
        node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
    }, [blockCount]);

    return (
        <div className="program-panel">
            <h2 className="program-panel__title">Программа</h2>
            <CommandList
                zoneId="program-root"
                commands={program}
                depth={0}
                emptyText="Перетащи блоки сюда"
                activePath={activePath}
                isRunning={isRunning}
                onRemove={onRemove}
                onTimesChange={onTimesChange}
                scrollRef={scrollRef}
            />
        </div>
    );
}
