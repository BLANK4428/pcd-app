# САПР: компоновка полным перебором (Next.js)

Чтение списка соединений (Allegro, EDIF, Calay) → графы ГКС, ГЭК, ВГС → матрицы A, B, Q, R → компоновка по печатным платам.

## Запуск локально
    npm install
    npm run dev          # http://localhost:3000

## Сборка и проверка перед публикацией
    npm run build
    npm start

## Публикация на Vercel
    npm install -g vercel
    vercel login
    vercel --prod

## Структура
- `lib/pcb-logic.ts`: разбор файлов, матрицы, графы, полный перебор и жадный алгоритм
- `components/GraphViewer.tsx`: граф (масштаб, сдвиг, подсветка связей)
- `components/BoardsView.tsx`: разнесение компонентов по печатным платам
- `app/page.tsx`: интерфейс

Полный перебор включается при n ≤ 12 элементов, иначе жадный алгоритм (`EXHAUSTIVE_LIMIT`).
