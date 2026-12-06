import type { Command } from '../../interfaces/Level';

/*
Эталонные решения всех 25 уровней.

Используются для автопроверки контента (services/levels/validate и тесты):
каждое решение должно давать победу, 3 звезды и укладываться в parBlocks.
*/

let refCounter = 0;
function nextRefId() {
    refCounter += 1;
    return `ref-${refCounter}`;
}

const move = (): Command => ({ type: 'move', id: nextRefId() });
const turnLeft = (): Command => ({ type: 'turn', direction: 'left', id: nextRefId() });
const turnRight = (): Command => ({ type: 'turn', direction: 'right', id: nextRefId() });
const pick = (): Command => ({ type: 'pick', id: nextRefId() });
const repeat = (times: number, body: Command[]): Command => ({ type: 'repeat', times, body, id: nextRefId() });
const ifWall = (then: Command[]): Command => ({ type: 'if', condition: 'wallAhead', then, id: nextRefId() });

export const REFERENCE_SOLUTIONS: Record<number, Command[]> = {
    // ГЛАВА 1: BASICS
    1: [move(), move(), move()],
    2: [move(), move(), turnRight(), move(), move()],
    3: [move(), move(), move(), turnRight(), move(), move()],
    4: [move(), move(), turnRight(), move(), move(), turnLeft(), move(), move(), turnRight(), move()],
    5: [
        move(), move(), move(), turnRight(),
        move(), move(), turnRight(),
        move(), move(), move(), turnLeft(),
        move(),
    ],

    // ГЛАВА 2: COLLECT
    6: [move(), pick(), move(), move()],
    7: [move(), pick(), move(), turnRight(), move(), pick(), turnLeft(), move()],
    8: [
        turnLeft(), move(), move(), pick(),
        turnRight(), move(), move(), move(), pick(),
        turnRight(), move(), move(),
    ],
    9: [
        move(), pick(), move(), move(), turnRight(),
        move(), move(), turnRight(),
        move(), pick(), move(), move(),
    ],
    10: [
        move(), pick(), move(), move(), pick(), turnRight(),
        move(), pick(), move(), turnRight(),
        move(), pick(), move(), move(),
    ],

    // ГЛАВА 3: CONDITIONS
    11: [ifWall([turnRight()]), move(), turnLeft(), move(), move()],
    12: [ifWall([turnRight()]), move(), turnLeft(), move(), move(), move(), move(), turnLeft(), move()],
    13: [move(), move(), ifWall([turnRight()]), move(), move(), turnLeft(), move(), move()],
    14: [move(), ifWall([turnRight()]), move(), move(), turnLeft(), move(), move(), move()],
    15: [
        ifWall([turnRight()]), move(), move(), turnLeft(),
        move(), move(), move(), move(), turnRight(),
        move(),
    ],

    // ГЛАВА 4: LOOPS
    16: [repeat(3, [move()])],
    17: [repeat(3, [move(), move(), move(), turnRight()])],
    18: [repeat(5, [move()])],
    19: [
        repeat(2, [
            move(), move(), move(), turnRight(),
            move(), move(), turnLeft(),
        ]),
    ],
    20: [repeat(2, [repeat(3, [move()]), turnRight()])],

    // ГЛАВА 5: EXAM
    21: [
        move(), pick(), move(), turnRight(),
        move(), move(), turnLeft(),
        move(), move(), turnLeft(),
        move(), move(),
    ],
    22: [
        move(), pick(), turnRight(),
        move(), move(), turnLeft(),
        move(), move(), move(), turnLeft(),
        move(), move(), pick(), turnLeft(),
        move(),
    ],
    23: [
        repeat(4, [move()]), pick(), turnRight(),
        repeat(2, [move()]), turnRight(),
        repeat(4, [move()]), pick(), turnLeft(),
        repeat(2, [move()]), turnLeft(),
        repeat(4, [move()]),
    ],
    24: [
        turnRight(), repeat(2, [move()]), turnLeft(),
        repeat(2, [move()]), turnLeft(),
        repeat(2, [move()]), turnRight(),
        repeat(2, [move()]), pick(), turnRight(),
        repeat(4, [move()]), pick(), turnRight(),
        repeat(4, [move()]),
    ],
    25: [
        ifWall([turnRight()]),
        repeat(2, [move()]), pick(), turnLeft(),
        repeat(2, [move(), move(), pick()]), turnLeft(),
        repeat(2, [move()]),
    ],
};
