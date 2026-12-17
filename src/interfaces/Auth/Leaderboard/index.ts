// Строка рейтинга: публичные данные — ник, звёзды, уровни
export interface ILeaderboardEntry {
    rank: number;
    user_id: number;
    nickname: string;
    total_stars: number;
    completed_levels: number;
}
