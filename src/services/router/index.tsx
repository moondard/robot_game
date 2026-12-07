import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';

import { Auth } from '../../features/Auth';
import { Shop } from '../../features/Shop';
import { Game } from '../../features/Game';
import { MainMenu } from '../../features/MainMenu';
import { LevelMap } from '../../features/LevelMap';
import { Achievements } from '../../features/Achievements';
import { Leaderboard } from '../../features/Leaderboard';

import { useAuthStore } from '../../store/Auth/useAuthStore';

/*
Экран игры с key по id уровня: смена уровня полностью пересоздаёт
компонент, поэтому программа и трассировка не переносятся между уровнями.
*/
function GameScreen() {
    const { id } = useParams<{ id: string }>();
    return <Game key={id ?? 'none'} />;
}

/*
Обёртка для защищённых маршрутов
пользователь берётся из auth-стора, заполненного при bootstrap приложения;
replace — чтобы не засорять историю браузера и не застрять в цикле "назад"
*/
function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const user = useAuthStore((state) => state.user);
    const status = useAuthStore((state) => state.status);

    if (status === 'booting') {
        return null;
    }

    return user ? <>{children}</> : <Navigate to="/login" replace />;
}

/* 
Централизованный роутер приложения
Все защищённые экраны оборачиваются в ProtectedRoute
*/
export function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Auth />} />
                <Route path="/menu" element={<ProtectedRoute><MainMenu /></ProtectedRoute>} />
                <Route path="/game/:id" element={
                    <ProtectedRoute>
                        <GameScreen />
                    </ProtectedRoute>
                } />
                <Route path="/map" element={
                    <ProtectedRoute>
                        <LevelMap />
                    </ProtectedRoute>
                } />
                <Route path="/shop" element={
                    <ProtectedRoute>
                        <Shop />
                    </ProtectedRoute>
                } />
                <Route path="/achievements" element={
                    <ProtectedRoute>
                        <Achievements />
                    </ProtectedRoute>
                } />
                <Route path="/leaderboard" element={
                    <ProtectedRoute>
                        <Leaderboard />
                    </ProtectedRoute>
                } />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}