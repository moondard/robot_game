import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    DndContext,
    PointerSensor,
    pointerWithin,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';

import type {
    AllowedCommand,
    Command,
    ExecutionError,
    GoalFailure,
    IExecutionStep,
    ILevel,
    IRobotState,
} from '../../interfaces/Level';

import { LEVELS } from '../../data/Levels';

import { checkGoal, execute } from '../../services/interpreter';
import {
    appendToZone,
    collectCommandTypes,
    countBlocks,
    insertBeforeCommand,
    removeCommandById,
    setRepeatTimes,
    validateProgram,
    type ProgramIssue,
} from '../../services/program';

import { ApiError } from '../../services/api/client';
import { useProgressStore } from '../../store/Progress/useProgressStore';

import { Board } from '../../components/Board';
import { ProgramPanel } from '../../components/ProgramPanel';
import { CommandPalette } from '../../components/CommandPalette';

import './styles.scss';

type RunResult =
    | { status: 'win'; stars: number; coinsEarned: number; saveError?: string }
    | { status: 'fail'; reason: string; absorbed: boolean };

type Speed = 1 | 2 | 4;

// Уникальный id для команды
let cmdCounter = 0;
function nextId() {
    cmdCounter += 1;
    return `cmd-${cmdCounter}`;
}

// Создание команды по типу блока из палитры
function createCommand(commandType: string): Command | null {
    switch (commandType) {
        case 'move': return { type: 'move', id: nextId() };
        case 'turn-left': return { type: 'turn', direction: 'left', id: nextId() };
        case 'turn-right': return { type: 'turn', direction: 'right', id: nextId() };
        case 'pick': return { type: 'pick', id: nextId() };
        case 'repeat': return { type: 'repeat', times: 2, body: [], id: nextId() };
        case 'if': return { type: 'if', condition: 'wallAhead', then: [], id: nextId() };
        default: return null;
    }
}

const RU_DIRECTIONS: Record<string, string> = {
    up: 'вверх',
    right: 'вправо',
    down: 'вниз',
    left: 'влево',
};

const RU_COMMANDS: Record<AllowedCommand, string> = {
    move: 'Вперёд',
    turn: 'Поворот',
    pick: 'Взять',
    repeat: 'Повторить',
    if: 'Если',
};

function countCoinsOnLevel(level: ILevel): number {
    let count = 0;
    for (const row of level.grid) {
        for (const cell of row) {
            if (cell === 'coin') count += 1;
        }
    }
    return count;
}

// Текст лога по событию (null — лог не меняется)
function stepToLog(step: IExecutionStep): string | null {
    const note = step.note;
    if (!note) return null;
    switch (note.kind) {
        case 'move':
            return `Шаг вперёд → (${note.to.x}, ${note.to.y})`;
        case 'blocked':
            return note.absorbed
                ? '🛡️ Амортизатор: удар поглощён, робот остался на месте'
                : 'Стена! Робот не может пройти';
        case 'turn':
            return `Поворот → ${RU_DIRECTIONS[note.to] ?? note.to}`;
        case 'pick':
            return note.collected
                ? `Монета собрана! Всего: ${step.state.coins}`
                : 'Здесь нет монеты';
        case 'repeat-iteration':
            return `🔁 Проход ${note.index} из ${note.total}`;
        case 'if-check':
            return note.result ? '❓ Стена впереди — да' : '❓ Стена впереди — нет';
        case 'exit':
            return null;
        case 'limit':
            return 'Слишком много шагов — выполнение остановлено';
    }
}

function formatIssues(issues: ProgramIssue[]): string {
    const first = issues[0];
    switch (first.code) {
        case 'empty':
            return 'Программа пуста — перетащи блоки';
        case 'disallowed':
            return `Команда «${RU_COMMANDS[first.command]}» не разрешена на этом уровне`;
        case 'empty-body':
            return first.blockType === 'repeat'
                ? 'Заполни тело блока «Повторить»'
                : 'Заполни тело блока «Если»';
        case 'too-deep':
            return 'Слишком глубокая вложенность блоков';
        case 'too-many-blocks':
            return 'Слишком много блоков в программе';
    }
}

function formatFailures(failures: GoalFailure[], state: IRobotState, level: ILevel): string {
    const parts: string[] = [];
    if (failures.includes('exit')) parts.push('робот не дошёл до выхода');
    if (failures.includes('coins')) {
        parts.push(`собрано монет: ${state.coins} из ${countCoinsOnLevel(level)}`);
    }
    if (failures.includes('required')) {
        const required = level.goal.requiredCommands ?? [];
        parts.push(`нужна команда: ${required.map((c) => RU_COMMANDS[c]).join(', ')}`);
    }
    return parts.join('. ');
}

// Первый удар в прогоне поглощён амортизатором
function hasAbsorbedHit(steps: IExecutionStep[]): boolean {
    return steps.some((step) => step.note?.kind === 'blocked' && step.note.absorbed === true);
}

/*
Экран игры: поле, робот, редактор программы, отладчик.
Запуск → трассировка шагов → плейбек с паузой/шагом/скоростью → проверка цели.
*/
export function Game() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const levelId = Number(id);
    const level = LEVELS.find((l) => l.id === levelId);

    const completeLevel = useProgressStore((s) => s.completeLevel);
    // Статус уровня в прогрессе: прямой URL не должен открывать заблокированные уровни
    const levelStatus = useProgressStore((s) => s.levels.find((l) => l.id === levelId)?.status);
    // Эффекты магазина читаются из серверного прогресса
    const upgrades = useProgressStore((s) => s.upgrades);
    const turboOwned = (upgrades['turbo'] ?? 0) > 0;
    const hasShockAbsorber = (upgrades['shock-absorber'] ?? 0) > 0;
    // Подсказки: запас расходника, открытые уровни и всего потрачено
    const hintsLeft = useProgressStore((s) => s.inventory['hint-pack'] ?? 0);
    const hintLevels = useProgressStore((s) => s.hintLevels);
    const hintsUsed = useProgressStore((s) => s.hintsUsed);
    const openHint = useProgressStore((s) => s.openHint);

    // Программа игрока
    const [program, setProgram] = useState<Command[]>([]);
    // Трассировка текущего запуска
    const [runSteps, setRunSteps] = useState<IExecutionStep[] | null>(null);
    const [stepIndex, setStepIndex] = useState(-1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState<Speed>(1);
    // Снимок параметров запуска: изменение программы не влияет на текущий прогон
    const [usedCommands, setUsedCommands] = useState<AllowedCommand[]>([]);
    const [runBlocks, setRunBlocks] = useState(0);
    const [result, setResult] = useState<RunResult | null>(null);
    const [runError, setRunError] = useState<string | null>(null);
    // Подсказка уровня: запрос в процессе и ошибка последней попытки
    const [hintLoading, setHintLoading] = useState(false);
    const [hintError, setHintError] = useState<string | null>(null);
    // Амортизатор срабатывает один раз за сессию уровня: сбрасывается
    // только при размонтировании Game (выход на карту/меню/другой уровень)
    const [absorberSpent, setAbsorberSpent] = useState(false);
    const finishedRef = useRef(false);
    // После drag&drop подавляем клик по блоку палитры (click срабатывает после pointerup)
    const suppressClickRef = useRef(false);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    );

    // Производные значения для отрисовки
    const currentStep = runSteps !== null && stepIndex >= 0 ? runSteps[stepIndex] : null;
    const robotState: IRobotState = currentStep?.state
        ?? level?.start
        ?? { x: 0, y: 0, direction: 'right', coins: 0 };
    const currentGrid = currentStep?.grid ?? level?.grid ?? [];
    const activePath = currentStep?.path ?? [];

    const blockCount = countBlocks(program);
    const usedTypes = collectCommandTypes(program);
    const par = level?.goal.parBlocks ?? 0;
    const tolerance = par + Math.max(2, Math.ceil(par * 0.25));
    const totalCoins = level ? countCoinsOnLevel(level) : 0;
    const required = level?.goal.requiredCommands ?? [];
    const isRunning = runSteps !== null && result === null;
    // Скорость проигрывания: переключатель появляется только после покупки турбо
    const playbackSpeed = turboOwned ? speed : 1;
    // Подсказка уровня уже открыта (оплачена ранее)
    const hintUnlocked = hintLevels.includes(levelId);
    // Амортизатор доступен: куплен и ещё не сработал на этом уровне
    const absorberAvailable = hasShockAbsorber && !absorberSpent;

    // Лог: последний шаг с текстом (exit-события текст не меняют)
    const log = useMemo(() => {
        if (!runSteps || stepIndex < 0) return '';
        for (let i = stepIndex; i >= 0; i--) {
            const text = stepToLog(runSteps[i]);
            if (text) return text;
        }
        return '';
    }, [runSteps, stepIndex]);

    // Финал прогона: проверка цели, звёзды, сохранение на сервере
    const finishRun = async (
        finalState: IRobotState,
        error?: ExecutionError,
        absorbed = false,
    ) => {
        if (!level || finishedRef.current) return;
        finishedRef.current = true;

        if (error) {
            setResult({
                status: 'fail',
                absorbed,
                reason: error === 'wall'
                    ? absorbed
                        ? 'Первый удар поглощён, но второе столкновение завершило программу'
                        : 'Робот врезался в стену'
                    : 'Слишком много шагов выполнения',
            });
            return;
        }

        const goal = checkGoal(level, finalState, {
            blockCount: runBlocks,
            usedCommands,
        });

        if (!goal.success) {
            setResult({
                status: 'fail',
                absorbed,
                reason: formatFailures(goal.failures, finalState, level),
            });
            return;
        }

        // Прогресс и монеты считает сервер; клиент только показывает результат
        try {
            const completion = await completeLevel(level.id, goal.stars, runBlocks);
            setResult({ status: 'win', stars: goal.stars, coinsEarned: completion.coinsAwarded });
        } catch (saveError) {
            setResult({
                status: 'win',
                stars: goal.stars,
                coinsEarned: 0,
                saveError: saveError instanceof ApiError
                    ? `Прогресс не сохранён: ${saveError.message}`
                    : 'Прогресс не сохранён: сервер недоступен. Запусти бэкенд и пройди уровень заново.',
            });
        }
    };

    // Применить следующий шаг трассировки: остановка на ошибке и на последнем шаге
    const applyNext = (next: number) => {
        if (!runSteps) return;
        const step = runSteps[next];
        const absorbed = hasAbsorbedHit(runSteps);
        if (step.event === 'error') {
            setIsPlaying(false);
            void finishRun(step.state, step.error, absorbed);
        } else if (next === runSteps.length - 1) {
            setIsPlaying(false);
            void finishRun(step.state, undefined, absorbed);
        }
        setStepIndex(next);
    };

    // Плейбек: тикер проигрывает следующий шаг через задержку, зависящую от скорости
    useEffect(() => {
        if (!isPlaying || !runSteps) return;
        if (stepIndex >= runSteps.length - 1) return;

        const delay = 520 / playbackSpeed;
        const timer = window.setTimeout(() => {
            applyNext(stepIndex + 1);
        }, delay);

        return () => window.clearTimeout(timer);
    });

    const handleRun = () => {
        if (!level || isPlaying) return;

        const validation = validateProgram(program, level.allowedCommands);
        if (!validation.ok) {
            setRunError(formatIssues(validation.issues));
            return;
        }

        setRunError(null);
        finishedRef.current = false;

        // Амортизатор: без него первое же столкновение завершает прогон
        const { steps, usedCommands: used } = execute(program, level, {
            wallInsurance: absorberAvailable,
        });
        // Поглощённый удар в трассировке — амортизатор потрачен до конца сессии уровня
        if (absorberAvailable && hasAbsorbedHit(steps)) {
            setAbsorberSpent(true);
        }
        setUsedCommands(used);
        setRunBlocks(countBlocks(program));
        setRunSteps(steps);
        setResult(null);
        setStepIndex(-1);

        if (steps.length === 0) {
            // Пустая трассировка: цель проверяется сразу
            void finishRun(level.start);
            return;
        }

        setIsPlaying(true);
    };

    const handleStop = () => {
        setIsPlaying(false);
        setRunSteps(null);
        setStepIndex(-1);
        setResult(null);
        setUsedCommands([]);
        setRunError(null);
        finishedRef.current = false;
    };

    const handleReset = () => {
        handleStop();
        setProgram([]);
    };

    // Использовать подсказку: сервер списывает 1 из инвентаря
    const handleUseHint = async () => {
        if (!level || hintLoading || hintsLeft === 0) return;
        setHintLoading(true);
        setHintError(null);

        const hintResult = await openHint(level.id);
        setHintLoading(false);

        if (!hintResult.ok) {
            setHintError(hintResult.reason === 'no-hints'
                ? 'Подсказки закончились — купи набор в магазине'
                : 'Не удалось открыть подсказку. Попробуйте ещё раз.');
        }
    };

    const handleStep = () => {
        if (!runSteps || result || isPlaying) return;
        if (stepIndex >= runSteps.length - 1) return;
        applyNext(stepIndex + 1);
    };

    const handleRemove = (cmdId: string) => {
        setProgram((prev) => removeCommandById(prev, cmdId));
    };

    const handleTimesChange = (cmdId: string, times: number) => {
        setProgram((prev) => setRepeatTimes(prev, cmdId, times));
    };

    // Клик по блоку палитры — альтернатива drag&drop: добавить в конец программы
    const handleAdd = (commandType: string) => {
        if (!level || isRunning || suppressClickRef.current) return;
        const newCmd = createCommand(commandType);
        if (!newCmd) return;
        setProgram((prev) => appendToZone(prev, 'root', newCmd));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        if (!level || isRunning) return;

        const { active, over } = event;
        if (!over) return;

        const commandType = active.data.current?.commandType as string | undefined;
        if (!commandType) return;
        const newCmd = createCommand(commandType);
        if (!newCmd) return;

        // Жест был drag'ом — клик по палитре после него подавляем
        suppressClickRef.current = true;
        window.setTimeout(() => {
            suppressClickRef.current = false;
        }, 0);

        const overId = String(over.id);
        setProgram((prev) => {
            // Бросок на блок — вставка перед ним
            if (overId.startsWith('item-')) {
                return insertBeforeCommand(prev, overId.slice('item-'.length), newCmd);
            }
            // Бросок в тело repeat
            if (overId.startsWith('body-')) {
                return appendToZone(prev, { kind: 'repeat-body', id: overId.slice('body-'.length) }, newCmd);
            }
            // Бросок в тело if
            if (overId.startsWith('then-')) {
                return appendToZone(prev, { kind: 'if-then', id: overId.slice('then-'.length) }, newCmd);
            }
            // Бросок в корень программы
            if (overId === 'program-root') {
                return appendToZone(prev, 'root', newCmd);
            }
            return prev;
        });
    };

    const handleNextLevel = () => {
        if (!level) return;
        const index = LEVELS.findIndex((l) => l.id === level.id);
        const nextLevel = LEVELS[index + 1];
        navigate(nextLevel ? `/game/${nextLevel.id}` : '/map');
    };

    if (!level) {
        return (
            <div className="game game--error">
                <p>Уровень не найден</p>
                <button onClick={() => navigate('/map')}>← К карте</button>
            </div>
        );
    }

    if (levelStatus === 'locked') {
        return (
            <div className="game game--error">
                <p>🔒 Уровень ещё заблокирован</p>
                <button onClick={() => navigate('/map')}>← К карте</button>
            </div>
        );
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={pointerWithin}
            onDragEnd={handleDragEnd}
        >
            <div className="game">
                <header className="game__header">
                    <button className="game__back" onClick={() => navigate('/map')}>
                        ← К карте
                    </button>
                    <h1 className="game__title">{level.name}</h1>
                    <div className="game__id">Уровень {level.id}</div>
                </header>

                <div className="game__content">
                    <div className="game__left">
                        <Board
                            grid={currentGrid}
                            robot={robotState}
                            isRunning={isPlaying}
                        />
                        {log && <div className="game__log">{log}</div>}
                    </div>

                    <div className="game__right">
                        <section className="game__goal">
                            <h2 className="game__goal-title">Задание</h2>
                            <div className="game__goal-item">
                                🚪 Дойти до выхода
                                {level.goal.collectAllCoins && (
                                    ` + собрать монеты (${totalCoins})`
                                )}
                            </div>
                            {required.length > 0 && (
                                <div className="game__goal-item">
                                    Нужно использовать:{' '}
                                    {required.map((cmd) => (
                                        <span
                                            key={cmd}
                                            className={`game__goal-cmd ${usedTypes.includes(cmd) ? 'game__goal-cmd--done' : ''}`}
                                        >
                                            {usedTypes.includes(cmd) ? '✓ ' : ''}{RU_COMMANDS[cmd]}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <div className="game__goal-item">
                                Блоков: <strong>{blockCount}</strong>
                                <span className="game__goal-par">
                                    {' '}· 3★ ≤ {par} · 2★ ≤ {tolerance}
                                </span>
                            </div>
                            {hasShockAbsorber && (
                                <div className="game__goal-upgrade">
                                    {absorberAvailable
                                        ? '🛡️ Амортизатор активен'
                                        : '🛡️ Амортизатор уже сработал на этом уровне'}
                                </div>
                            )}
                            {level.hint && (
                                hintUnlocked ? (
                                    <>
                                        <div className="game__goal-hint">💡 {level.hint}</div>
                                        <div className="game__goal-hint-count">
                                            Подсказки: осталось {hintsLeft} · использовано {hintsUsed}
                                        </div>
                                    </>
                                ) : hintsLeft > 0 ? (
                                    <button
                                        className="game__hint-btn"
                                        onClick={handleUseHint}
                                        disabled={hintLoading || isRunning}
                                    >
                                        {hintLoading
                                            ? '…'
                                            : `💡 Использовать 1 подсказку (осталось ${hintsLeft})`}
                                    </button>
                                ) : (
                                    <button
                                        className="game__hint-btn game__hint-btn--shop"
                                        onClick={() => navigate('/shop')}
                                    >
                                        💡 Подсказок нет — купить в магазине
                                    </button>
                                )
                            )}
                            {hintError && (
                                <div className="game__hint-error">{hintError}</div>
                            )}
                        </section>

                        <ProgramPanel
                            program={program}
                            activePath={activePath}
                            isRunning={isRunning}
                            onRemove={handleRemove}
                            onTimesChange={handleTimesChange}
                        />
                        <CommandPalette allowed={level.allowedCommands} onAdd={handleAdd} />

                        {turboOwned && runSteps !== null && (
                            <div className="game__speed">
                                ⚡ Скорость:{' '}
                                {([1, 2, 4] as Speed[]).map((s) => (
                                    <button
                                        key={s}
                                        className={`game__speed-btn ${speed === s ? 'game__speed-btn--active' : ''}`}
                                        onClick={() => setSpeed(s)}
                                    >
                                        {s}×
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="game__actions">
                            {(!runSteps || result) && (
                                <button
                                    className="game__run"
                                    onClick={handleRun}
                                    disabled={isPlaying}
                                >
                                    ▶ Запустить
                                </button>
                            )}
                            {runSteps && !result && (
                                <>
                                    <button
                                        className="game__run"
                                        onClick={() => setIsPlaying((p) => !p)}
                                    >
                                        {isPlaying ? '⏸ Пауза' : '▶ Дальше'}
                                    </button>
                                    <button
                                        className="game__step"
                                        onClick={handleStep}
                                        disabled={isPlaying || stepIndex >= runSteps.length - 1}
                                    >
                                        ⏭ Шаг
                                    </button>
                                    <button className="game__reset" onClick={handleStop}>
                                        ⏹ Стоп
                                    </button>
                                </>
                            )}
                            <button
                                className="game__reset"
                                onClick={handleReset}
                                disabled={isPlaying}
                            >
                                ↺ Сброс
                            </button>
                        </div>

                        {runError && (
                            <div className="game__run-error">{runError}</div>
                        )}
                    </div>
                </div>

                {result && (
                    <div className="game__overlay">
                        <div className="game__dialog">
                            {result.status === 'win' ? (
                                <>
                                    <div className="game__dialog-title">🎉 Победа!</div>
                                    <div className="game__dialog-stars">
                                        {[1, 2, 3].map((star) => (
                                            <span
                                                key={star}
                                                className={`game__dialog-star ${star <= result.stars ? 'game__dialog-star--filled' : ''}`}
                                            >
                                                ★
                                            </span>
                                        ))}
                                    </div>
                                    <div className="game__dialog-text">
                                        {result.coinsEarned > 0 && `+${result.coinsEarned} 🪙`}
                                        {result.coinsEarned === 0 && !result.saveError
                                            && 'Монеты за этот уровень уже получены'}
                                        <div className="game__dialog-blocks">
                                            Блоков: {runBlocks} / {level.goal.parBlocks}
                                        </div>
                                    </div>
                                    {result.saveError && (
                                        <div className="game__dialog-warning">{result.saveError}</div>
                                    )}
                                    <div className="game__dialog-actions">
                                        <button
                                            className="game__dialog-btn"
                                            onClick={handleStop}
                                        >
                                            Ещё раз
                                        </button>
                                        <button
                                            className="game__dialog-btn game__dialog-btn--primary"
                                            onClick={handleNextLevel}
                                        >
                                            Следующий уровень →
                                        </button>
                                        <button
                                            className="game__dialog-btn game__dialog-btn--map"
                                            onClick={() => navigate('/map')}
                                        >
                                            🗺 К карте уровней
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="game__dialog-title">
                                        {result.absorbed ? '🛡️ Амортизатор помог' : '😕 Не получилось'}
                                    </div>
                                    {/* При поглощённом ударе техническая причина не показывается */}
                                    {!result.absorbed && (
                                        <div className="game__dialog-text">{result.reason}</div>
                                    )}
                                    <div className="game__dialog-note">
                                        {result.absorbed
                                            ? 'Первый удар поглощён. Программа сохранена — исправь её и запусти снова'
                                            : 'Программа сбрасывается — начни уровень заново'}
                                    </div>
                                    <div className="game__dialog-actions">
                                        {/* Продолжить редактирование можно только в прогоне,
                                            где амортизатор реально поглотил удар */}
                                        {result.absorbed && (
                                            <button
                                                className="game__dialog-btn game__dialog-btn--primary"
                                                onClick={handleStop}
                                            >
                                                ✏️ Продолжить редактирование
                                            </button>
                                        )}
                                        <button
                                            className={`game__dialog-btn ${result.absorbed ? '' : 'game__dialog-btn--primary'}`}
                                            onClick={handleReset}
                                        >
                                            ↺ Начать заново
                                        </button>
                                        <button
                                            className="game__dialog-btn game__dialog-btn--map"
                                            onClick={() => navigate('/map')}
                                        >
                                            🗺 К карте уровней
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </DndContext>
    );
}
