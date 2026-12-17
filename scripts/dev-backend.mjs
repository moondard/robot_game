/*
Запуск бэкенда одной командой: `npm run dev:backend`.

- Находит Python внутри backend/.venv (Windows: Scripts/python.exe, POSIX: bin/python).
- Если venv нет — создаёт его системным Python и ставит requirements.txt.
- `--setup-only` (npm run setup:backend) — только подготовка окружения, без старта сервера.
- Затем запускает backend/run.py: миграции Alembic + uvicorn --reload.
*/
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = dirname(dirname(fileURLToPath(import.meta.url)));
const BACKEND_DIR = join(ROOT_DIR, 'backend');
const VENV_DIR = join(BACKEND_DIR, '.venv');
const VENV_PYTHON = process.platform === 'win32'
    ? join(VENV_DIR, 'Scripts', 'python.exe')
    : join(VENV_DIR, 'bin', 'python');
const REQUIREMENTS = join(BACKEND_DIR, 'requirements.txt');

const SETUP_ONLY = process.argv.includes('--setup-only');

// Системный Python для создания venv (когда его ещё нет)
function findSystemPython() {
    const candidates = process.platform === 'win32'
        ? [
            { cmd: process.env.PYTHON ?? 'python', args: [] },
            { cmd: 'py', args: ['-3'] },
        ]
        : [
            { cmd: process.env.PYTHON ?? 'python3', args: [] },
            { cmd: 'python', args: [] },
        ];

    for (const candidate of candidates) {
        const probe = spawnSync(candidate.cmd, [...candidate.args, '--version'], { stdio: 'ignore' });
        if (probe.status === 0) return candidate;
    }
    return null;
}

function run(command, args) {
    const result = spawnSync(command, args, { stdio: 'inherit' });
    if (result.error) {
        console.error(`Не удалось запустить: ${command}. ${result.error.message}`);
        process.exit(1);
    }
    if (result.status !== 0) {
        console.error(`Команда завершилась с ошибкой: ${command} ${args.join(' ')}`);
        process.exit(result.status ?? 1);
    }
}

function ensureVenv() {
    const needsCreate = !existsSync(VENV_PYTHON);
    // setup:backend обновляет зависимости даже при готовом venv
    if (!needsCreate && !SETUP_ONLY) return;

    if (needsCreate) {
        console.log('backend/.venv не найден — создаю окружение…');
        const python = findSystemPython();
        if (!python) {
            console.error('Python не найден. Установи Python 3.12+ и повтори: https://www.python.org/downloads/');
            process.exit(1);
        }
        run(python.cmd, [...python.args, '-m', 'venv', VENV_DIR]);
    }

    console.log(needsCreate
        ? 'Ставлю зависимости из requirements.txt (первый запуск может занять минуту)…'
        : 'Обновляю зависимости из requirements.txt…');
    run(VENV_PYTHON, ['-m', 'pip', 'install', '-r', REQUIREMENTS]);
    console.log('Окружение готово.');
}

ensureVenv();

if (SETUP_ONLY) {
    console.log('setup:backend — окружение и зависимости в порядке.');
    process.exit(0);
}

// Долгоживущий процесс: uvicorn с автоперезагрузкой внутри
const backend = spawn(VENV_PYTHON, [join(BACKEND_DIR, 'run.py')], {
    cwd: BACKEND_DIR,
    stdio: 'inherit',
});

backend.on('exit', (code, signal) => {
    // Убит по сигналу (Ctrl+C от concurrently) — это не ошибка
    process.exit(signal ? 0 : (code ?? 1));
});
