# Архитектура приложения «Твоя игра»

## Стек

- **Next.js** (App Router), **React**, **TypeScript**, **Tailwind CSS**
- Статический экспорт (`output: "export"`) — сборка в папку `out/`, затем копирование в `public/` для деплоя

## Роутинг

| Маршрут | Назначение |
|---------|------------|
| `/` | Подготовка игры: ввод имён, назначение клавиш, настройка персонажей. Переход в раунд 1 по кнопке «Начать». |
| `/round/1/` | Первый раунд: табло 6×5, выбор вопроса, показ вопроса (обычный / «Кот в мешке» / «Аукцион»). По завершении — кнопка «Перейти ко второму раунду». |
| `/round/2/` | Второй раунд: то же табло с другими темами и стоимостями (200–1000). По завершении — кнопка «Перейти к финальному раунду». |
| `/final/` | Финал: только игроки с положительным счётом; секретные ставки; по очереди показ вопроса и ответ; раскрытие результатов и победитель. |

Навигация выполняется через `router.push()` из хуков страниц (например, `useStartPageModel`, `RoundPageClient`, `useFinalPageModel`).

## Структура каталогов

```
src/
├── app/                    # Страницы и общий layout
│   ├── layout.tsx          # Корневой layout: провайдеры Theme, DevMode, Onboarding
│   ├── page.tsx            # Стартовая страница (подготовка)
│   ├── round/[roundId]/    # Страницы раундов 1 и 2
│   └── final/              # Страница финала
├── features/               # Логика по доменам
│   ├── start/              # Подготовка: игроки, валидация, resume
│   ├── round/              # Раунды: табло, вопросы, кот/аукцион, персистенция
│   ├── final/              # Финал: ставки, ответы, результат
│   ├── onboarding/         # Онбординг: шаги, флаг «уже видел»
│   ├── theme/              # Тема оформления (светлая/тёмная)
│   └── dev/                # Режим разработчика
├── components/             # UI-компоненты
│   ├── start/              # Карточки игроков, редактор персонажа, кнопки
│   ├── round/              # Табло, вид вопроса, карточки игроков раунда
│   ├── final/              # Экраны финала (ставки, вопрос, раскрытие, результат)
│   ├── ui/                 # Общие: Navbar
│   ├── onboarding/         # Оверлей онбординга
│   └── dev/                # Панели dev-mode (старт, раунд, финал)
├── lib/                    # Общая логика
│   ├── game/               # Данные раундов, проверка ответов, разметка доски
│   └── storage/            # Работа с localStorage (игра, финал, черновик старта)
└── types/                  # Типы (игра, персонаж и т.д.)
```

- **`src/app/layout.tsx`** — оборачивает приложение в `ThemeProvider`, `DevModeProvider`, `OnboardingProvider`. Атрибут `data-theme` на `<html>` управляется темой.
- **`src/features/*`** — хуки и вспомогательные функции по доменам; минимум UI.
- **`src/components/*`** — презентационные и контейнерные компоненты.

## Редюсеры и стейт-машины

Состояние страниц раунда и финала управляется редюсерами; логика сценариев вопросов вынесена в стейт-машины (чистые функции перехода).

**Редюсеры:**

- **Финал** — `src/features/final/model/state/finalModelStore.ts`: `finalModelReducer` обрабатывает действия смены фазы (`stake_intro` → `stake_turn` → `answer_ready` → `answering` → `reveal` → `result`), ввод ставки/ответа, тик таймера. Используется через `useReducer` в `useFinalPageModel`.
- **Раунд** — `src/features/round/model/state/roundModelStore.ts`: `roundModelReducer` обновляет темы, вид (табло/вопрос), текущий вопрос, `runtimeState` (фаза вопроса, отвечающий, таймер, право хода), `specialState` (кот в мешке, аукцион). Используется в `useRoundModelState`, откуда состояние попадает в `useRoundPageModel`.

**Стейт-машины раунда** (`src/features/round/model/`):

- **roundStateMachine.ts** — фазы обычного вопроса: `idle` → `waiting_buzz` (ожидание нажатия клавиши) → `answering` (ввод ответа) → `resolved`; хелперы `canPlayerAnswer`, `moveToAnsweringState`, `closeQuestionState`.
- **regularQuestionMachine.ts** — переходы при правильном/неправильном ответе (начисление очков, смена отвечающего или повтор таймера).
- **catInBagMachine.ts** — логика «Кот в мешке»: выбор получателя, ставка, ответ, обновление счёта.
- **auctionMachine.ts** — логика аукциона: `reduceAuctionBid` (ставки, правило ва-банк), `reduceAuctionPass` (пас, определение отвечающего), `reduceAuctionAnswer` (результат ответа).

Обработчики действий (клик по ячейке, ввод ответа, ставка в аукционе и т.д.) вызывают эти функции и передают результат в редюсер раунда или финала.
- **`src/lib/game/`** — данные тем и вопросов (`data/`), проверка ответа (`answerCheck.ts`), генерация разметки раунда с типами вопросов (`generateRoundLayout.ts`, `roundLayoutInternals.ts`).
- **`src/lib/storage/`** — сохранение/загрузка игроков, состояния раундов, финала и черновика старта в `localStorage`.

## Поток данных

- **Сохранение:** состояние раундов пишется в localStorage при изменениях (`useRoundPersistence` → `saveRoundState` в `gameStorage.ts`). Состояние финала — в `finalStorage.ts`. Список игроков после старта игры — в `gameStorage.ts` (`savePlayers`).
- **Восстановление:** при открытии корня `/` выполняется проверка «есть ли сохранённая игра» в `getResumeRoute()` (`useStartPageModel.helpers.ts`): при наличии данных финала или раунда выполняется редирект на `/final/`, `/round/2/` или `/round/1/`. Страницы раунда и финала при монтировании читают состояние из localStorage и инициализируют модель (например, `useRoundInitialization`, `loadFinalState`).

## Диаграммы (Mermaid)

Ниже — диаграммы в формате Mermaid: в GitLab, GitHub и в предпросмотре Markdown они отображаются как графы.

### Роутинг и экраны

```mermaid
flowchart LR
  Start["Старт /"]
  Round1["Раунд 1"]
  Round2["Раунд 2"]
  Final["Финал"]

  Start -->|"Начать игру"| Round1
  Round1 -->|"Далее"| Round2
  Round2 -->|"В финал"| Final
  Final -->|"Играть снова"| Start
```

### Провайдеры

```mermaid
flowchart TB
  subgraph app [App]
    ThemeProvider
    DevModeProvider
    OnboardingProvider
    Children[Children pages]
  end

  ThemeProvider --> DevModeProvider
  DevModeProvider --> OnboardingProvider
  OnboardingProvider --> Children
```

Провайдеры задают контекст для темы, dev-mode и онбординга; дочерние страницы используют их через хуки (`useTheme`, `useDevMode` и т.д.).
