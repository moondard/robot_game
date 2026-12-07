import { useEffect } from 'react';

import { AppRouter } from './services/router';
import { useAuthStore } from './store/Auth/useAuthStore';
import { useProgressStore } from './store/Progress/useProgressStore';

function App() {
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const authStatus = useAuthStore((state) => state.status);
  const loadProgress = useProgressStore((state) => state.load);
  const resetProgress = useProgressStore((state) => state.reset);
  const progressStatus = useProgressStore((state) => state.status);
  const progressError = useProgressStore((state) => state.error);

  // При загрузке страницы поднимаем сессию по сохранённому токену
  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  // Прогресс живёт на сервере: грузим после входа, сбрасываем после выхода
  useEffect(() => {
    if (authStatus === 'authenticated') void loadProgress();
    if (authStatus === 'anonymous') resetProgress();
  }, [authStatus, loadProgress, resetProgress]);

  // Пока неизвестно, авторизован ли пользователь, маршруты не рендерим
  if (authStatus === 'booting') {
    return <div className="app-splash">🤖 Загрузка…</div>;
  }

  // Прогресс нужен всем защищённым экранам: ждём загрузку или показываем ошибку
  if (authStatus === 'authenticated' && progressStatus !== 'ready') {
    if (progressStatus === 'error') {
      return (
        <div className="app-splash app-splash--error">
          <span>😕 {progressError}</span>
          <button className="app-splash__retry" onClick={() => void loadProgress()}>
            Повторить
          </button>
        </div>
      );
    }
    return <div className="app-splash">🤖 Загрузка…</div>;
  }

  return <AppRouter />;
}

export default App;
