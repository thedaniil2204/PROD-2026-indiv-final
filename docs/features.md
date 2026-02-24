# Функционал проекта

Описание игрового сценария, базовых фич и реализованных экстрафичей с указанием мест в коде.

---

## Базовый сценарий игры

1. **Подготовка** — на экране `/` участники вводят имена (2–6 игроков; по умолчанию отображаются 3 карточки, можно удалять до 2 или добавлять до 6), назначают клавиши для ответа, при необходимости настраивают персонажа. После валидации нажимают «Начать» (кнопка старта игры).
2. **Раунд 1** — табло с 6 темами по 5 вопросов (стоимости 100–500). Игрок с правом хода выбирает ячейку; открывается вопрос (обычный, «Кот в мешке» или «Аукцион»). Обычный: таймер 30 с, захват ответа по клавише, один ответ на игрока, начисление/снятие очков. Кот в мешке: выбор получателя (кроме себя), ставка 100 или 500, один игрок отвечает. Аукцион: ставки по очереди (мин — номинал, макс — счёт игрока), правило ва-банк; отвечает выигравший ставку.
3. **Раунд 2** — то же табло с другими темами и стоимостями 200–1000; кот в мешке — ставки 200 или 1000.
4. **Финал** — участвуют только игроки с положительным счётом. Оглашается тема; каждый по очереди делает секретную ставку (от 1 до своего счёта). Затем по очереди: кнопка «Готов» → показ вопроса и таймер 60 с → ответ. После всех — раскрытие ответов и правильного ответа, пересчёт счёта, экран победителя.

---

## Подготовка игры

- Ввод имён (валидация: не пустое, минимум 2 символа, максимум 20, уникальные имена).
- Назначение клавиши ответа каждому игроку (отображается в интерфейсе, уникальность проверяется).
- Код: [src/features/start/model/playerSetup.ts](../src/features/start/model/playerSetup.ts) — `validateStartPlayers`, константы `MIN_NAME_LENGTH`, `MAX_NAME_LENGTH`; [src/components/start/StartScreenSection.tsx](../src/components/start/StartScreenSection.tsx) — отображение карточек и ошибок валидации.

---

## Раунды

- Табло 6 тем × 5 вопросов; стоимости раунда 1: 100–500, раунда 2: 200–1000.
- Сыгранные ячейки недоступны. Показано, кто выбирает вопрос (право хода: первый игрок в начале; во втором раунде — с наименьшим счётом; далее — кто правильно ответил или кому передали «кота»).
- Состояние раунда сохраняется и восстанавливается после перезагрузки страницы.
- Код: [src/components/round/RoundBoardView.tsx](../src/components/round/RoundBoardView.tsx), [src/features/round/model/useRoundPageModel.ts](../src/features/round/model/useRoundPageModel.ts), [src/features/round/model/useRoundPersistence.ts](../src/features/round/model/useRoundPersistence.ts), [src/features/round/model/useRoundInitialization.ts](../src/features/round/model/useRoundInitialization.ts).

---

## Режим вопроса

- При открытии обычного вопроса: текст вопроса, таймер 30 с, тема и подсказки с клавишами.
- Игроки захватывают право ответа нажатием своей клавиши; интерфейс подсвечивает отвечающего.
- Ввод ответа и проверка: при правильном — начисление очков, возврат на табло, право хода у ответившего; при неправильном — снятие очков, при наличии других игроков без попытки — снова таймер. Один игрок не может ответить на один вопрос дважды.
- Код: [src/features/round/model/effects/useRoundBuzzHotkeysEffect.ts](../src/features/round/model/effects/useRoundBuzzHotkeysEffect.ts), [src/features/round/model/roundStateMachine.ts](../src/features/round/model/roundStateMachine.ts) — `canPlayerAnswer`, `failedResponderIds`; [src/components/round/RoundQuestionView.tsx](../src/components/round/RoundQuestionView.tsx).

---

## Кот в мешке и Аукцион

- **Кот в мешке:** игрок, открывший ячейку, выбирает, кому передать вопрос (самому себе передать нельзя). Озвучивается тема из отдельного банка (не с табло). Получатель выбирает ставку: раунд 1 — 100 или 500, раунд 2 — 200 или 1000. Открывается текст вопроса, игрок отвечает один; начисление/снятие по ставке; право хода у получившего «кота».
- **Аукцион:** игроки по очереди делают ставки (минимум — номинал вопроса, максимум — свой счёт). Ва-банк можно перебить только ва-банком. Отвечает сделавший наибольшую ставку; начисление/снятие по его ставке; право хода остаётся у него.
- Код: [src/features/round/model/machines/catInBagMachine.ts](../src/features/round/model/machines/catInBagMachine.ts), [src/features/round/model/machines/auctionMachine.ts](../src/features/round/model/machines/auctionMachine.ts); обработчики в [src/features/round/model/useRoundSpecialActionHandlers.ts](../src/features/round/model/useRoundSpecialActionHandlers.ts) и в ядре раунда.

---

## Финал

- Участвуют только игроки с положительным счётом (отображается в интерфейсе).
- Оглашается тема финала; каждый по очереди вводит секретную ставку (от 1 до своего счёта) и подтверждает — остальные не видят ставку.
- По очереди: экран «На вопрос отвечает: N» с кнопкой «Готов» → после нажатия открывается вопрос и таймер 60 с → игрок вводит ответ. Затем следующий участник.
- После всех ответов — раскрытие ответов и правильного ответа, обновление счёта (ставка прибавляется или вычитается), экран результата с победителем и кнопкой «Играть снова».
- Код: [src/features/final/model/useFinalPageModel.ts](../src/features/final/model/useFinalPageModel.ts), [src/features/final/model/state/finalModelStore.ts](../src/features/final/model/state/finalModelStore.ts), [src/components/final/FinalAnswerReadyView.tsx](../src/components/final/FinalAnswerReadyView.tsx), [src/components/final/FinalRevealView.tsx](../src/components/final/FinalRevealView.tsx), [src/components/final/FinalResultView.tsx](../src/components/final/FinalResultView.tsx).

---

## Dev-mode

- Включение: переключатель в правом верхнем углу (иконка слайдера в Navbar).
- На табло подсвечиваются ячейки с типом «Кот в мешке» (CAT) и «Аукцион» (AUC).
- В режиме вопроса рядом с полем ввода показывается правильный ответ.
- Панели для смены счёта игроков и перехода по экранам: на экране подготовки — только навигация (Раунд 1/2, Финал); на экранах раунда и финала — смена счёта и навигация.
- Код: [src/features/dev/model/DevModeProvider.tsx](../src/features/dev/model/DevModeProvider.tsx), [src/components/round/RoundBoardView.tsx](../src/components/round/RoundBoardView.tsx) (isDevMode, метки CAT/AUC), [src/components/dev/DevStartPanel.tsx](../src/components/dev/DevStartPanel.tsx), [src/components/dev/DevRoundPanel.tsx](../src/components/dev/DevRoundPanel.tsx), [src/components/dev/DevFinalPanel.tsx](../src/components/dev/DevFinalPanel.tsx).

---

<a id="ekstrafichi"></a>

## Экстрафичи


| Экстрафича                     | Описание                                                                                                                                                           | Где реализовано                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Персонажи игроков**          | Аватар (пресет или загрузка своего изображения), отображение на карточках игрока в подготовке, раунде и финале.                                                    | [src/components/start/PlayerAvatar.tsx](../src/components/start/PlayerAvatar.tsx), [src/components/start/PlayerCard.tsx](../src/components/start/PlayerCard.tsx), пресеты и загрузка в [src/components/start/CharacterEditorScreen.tsx](../src/components/start/CharacterEditorScreen.tsx), тип `AvatarSource` в [src/types/character.ts](../src/types/character.ts).                                                                                                                               |
| **Настройка персонажа**        | Редактор внешности: причёска, одежда, аксессуары, цвета; рамка аватара и фон карточки.                                                                             | [src/components/start/CharacterEditorScreen.tsx](../src/components/start/CharacterEditorScreen.tsx), [src/components/start/editor/CharacterAppearanceControls.tsx](../src/components/start/editor/CharacterAppearanceControls.tsx), [src/components/start/editor/CardCustomizationControls.tsx](../src/components/start/editor/CardCustomizationControls.tsx), [src/components/start/CharacterPreview.tsx](../src/components/start/CharacterPreview.tsx).                                           |
| **Улучшенная проверка ответа** | Нормализация (регистр, ё/е, пунктуация, пробелы); допуск опечаток по Левенштейну; несколько допустимых вариантов ответа в вопросе.                                 | [src/lib/game/answerCheck.ts](../src/lib/game/answerCheck.ts): `normalizeAnswer`, `levenshteinDistance`, `isAnswerCorrectSingle`, массив вариантов в `isAnswerCorrect`.                                                                                                                                                                                                                                                                                                                    |
| **Настройка числа игроков**    | От 2 до 6 игроков на экране подготовки; по умолчанию 3 карточки, можно удалять до 2 или добавлять до 6. Кнопка добавления/удаления, валидация количества.                                                                 | [src/features/start/model/playerSetup.ts](../src/features/start/model/playerSetup.ts) — `MIN_PLAYERS`, `MAX_PLAYERS`, `INITIAL_PLAYERS`; [src/components/start/AddPlayerButton.tsx](../src/components/start/AddPlayerButton.tsx), [src/components/start/StartScreenSection.tsx](../src/components/start/StartScreenSection.tsx).                                                                                                                                                                                    |
| **Онбординг в игре**           | При первом запуске — пошаговый тур с подсветкой элементов интерфейса (карточки игроков, кнопка добавления, кнопка «Начать», шапка); отдельные шаги про экран вопроса (кто отвечает, кнопка «Назад» отменяет вопрос). | [src/features/onboarding/OnboardingProvider.tsx](../src/features/onboarding/OnboardingProvider.tsx), [src/components/onboarding/OnboardingOverlay.tsx](../src/components/onboarding/OnboardingOverlay.tsx), [src/features/onboarding/onboardingSteps.ts](../src/features/onboarding/onboardingSteps.ts); атрибуты `data-onboarding` в [src/components/start/StartScreenSection.tsx](../src/components/start/StartScreenSection.tsx) и [src/components/ui/Navbar.tsx](../src/components/ui/Navbar.tsx). |
| **Тёмная тема и смена тем**    | Переключатель светлой/тёмной темы в шапке; тема сохраняется в localStorage и применяется через CSS-переменные.                                                     | [src/features/theme/model/ThemeProvider.tsx](../src/features/theme/model/ThemeProvider.tsx), [src/app/styles/variables.css](../src/app/styles/variables.css) — `:root[data-theme="light"]`; переключатель в [src/components/ui/Navbar.tsx](../src/components/ui/Navbar.tsx).                                                                                                                                                                                                                     |
| **Анимации**                   | Плавные переходы цветов/границ; лёгкое увеличение кнопок при наведении (`.btn-hover-scale`); приподнятие и масштаб ячеек доски при наведении (`.cell-hover-lift`). | [src/app/styles/globals.css](../src/app/styles/globals.css) — `.btn-hover-scale`, `.cell-hover-lift`; переменные `--transition-duration-fast`, `--transition-duration-normal` в [src/app/styles/variables.css](../src/app/styles/variables.css); использование в кнопках и ячейках по всему приложению.                                                                                                                                                                                       |


