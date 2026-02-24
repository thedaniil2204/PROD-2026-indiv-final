# Граф связей

Связи между страницами, хранилищем и ключевыми модулями. Диаграммы в формате [Mermaid](https://mermaid.js.org/) — отображаются как интерактивные графы в GitLab, GitHub и в предпросмотре Markdown (например, в VS Code).

---

## Страницы и навигация

```mermaid
flowchart LR
  StartPage[StartPage]
  RoundPage1[RoundPageClient roundId 1]
  RoundPage2[RoundPageClient roundId 2]
  FinalPage[FinalPage]

  StartPage -->|"router.push /round/1/"| RoundPage1
  RoundPage1 -->|"router.push /round/2/"| RoundPage2
  RoundPage2 -->|"router.push /final/"| FinalPage
  FinalPage -->|"router.push /?skipResume=1"| StartPage
```

- **StartPage** (`src/app/page.tsx`) — при нажатии «Начать» (кнопка старта игры) в `useStartPageModel` вызывается `router.push("/round/1/")`.
- **RoundPageClient** (`src/app/round/[roundId]/RoundPageClient.tsx`) — по кнопке «Перейти ко второму раунду» или «Перейти к финальному раунду» в `RoundCompletionView` выполняется переход на `/round/2/` или `/final/`.
- **FinalPage** (`src/app/final/page.tsx`) — по кнопке «Играть снова» вызывается `restartGame` → очистка хранилища и `router.push("/?skipResume=1")`.

---

## Хранилище и восстановление

```mermaid
flowchart TB
  subgraph storage [localStorage]
    gameStorage[gameStorage]
    finalStorage[finalStorage]
    startDraft[startDraftStorage]
  end

  getResumeRoute[getResumeRoute]
  useRoundPersistence[useRoundPersistence]
  useFinalPersistence[useFinalPersistence]
  useStartPageModel[useStartPageModel]

  gameStorage -->|"loadPlayers, loadRoundState"| getResumeRoute
  finalStorage -->|"loadFinalState"| getResumeRoute
  getResumeRoute -->|"редирект на сохранённый экран"| useStartPageModel

  useRoundPersistence -->|"saveRoundState"| gameStorage
  useFinalPersistence -->|"save"| finalStorage
  useStartPageModel -->|"savePlayers при старте"| gameStorage
```

- **gameStorage** (`src/lib/storage/gameStorage.ts`) — ключи `tvgame:v1:players`, `tvgame:v1:round:1`, `tvgame:v1:round:2`. Хранит список игроков и состояние каждого раунда (view, currentQuestionId, answeredCellKeys, questionPhase, и т.д.).
- **finalStorage** (`src/lib/storage/finalStorage.ts`) — состояние финала (участники, ставки, ответы, фаза).
- **startDraftStorage** — черновик игроков на экране подготовки (до нажатия «Начать игру»).
- **getResumeRoute** (`src/features/start/model/useStartPageModel.helpers.ts`) — при загрузке `/` проверяет наличие сохранённого финала или раунда и возвращает маршрут для редиректа; вызывается из `useStartPageModel` при монтировании.

---

## Ключевые модели и компоненты

```mermaid
flowchart TB
  subgraph models [Модели страниц]
    useStartPageModel[useStartPageModel]
    useRoundPageModel[useRoundPageModel]
    useFinalPageModel[useFinalPageModel]
  end

  subgraph start [Старт]
    StartScreenSection[StartScreenSection]
    CharacterEditorScreen[CharacterEditorScreen]
  end

  subgraph round [Раунд]
    RoundBoardView[RoundBoardView]
    RoundQuestionView[RoundQuestionView]
    RoundCompletionView[RoundCompletionView]
  end

  subgraph final [Финал]
    FinalStakeTurnView[FinalStakeTurnView]
    FinalAnswerReadyView[FinalAnswerReadyView]
    FinalQuestionView[FinalQuestionView]
    FinalRevealView[FinalRevealView]
    FinalResultView[FinalResultView]
  end

  useStartPageModel --> StartScreenSection
  useStartPageModel --> CharacterEditorScreen
  useRoundPageModel --> RoundBoardView
  useRoundPageModel --> RoundQuestionView
  useRoundPageModel --> RoundCompletionView
  useFinalPageModel --> FinalStakeTurnView
  useFinalPageModel --> FinalAnswerReadyView
  useFinalPageModel --> FinalQuestionView
  useFinalPageModel --> FinalRevealView
  useFinalPageModel --> FinalResultView
```

Модели возвращают состояние и обработчики; страницы передают их в соответствующие компоненты.

---

## Редюсеры и стейт-машины

Состояние страниц раунда и финала хранится в редюсерах; сценарии вопросов (обычный, кот в мешке, аукцион) реализованы стейт-машинами как чистые функции.

```mermaid
flowchart TB
  subgraph final [Финал]
    useFinalPageModel[useFinalPageModel]
    finalModelReducer[finalModelReducer]
    finalModelStore[finalModelStore.ts]
  end

  subgraph round [Раунд]
    useRoundPageModel[useRoundPageModel]
    useRoundModelState[useRoundModelState]
    roundModelReducer[roundModelReducer]
    roundModelStore[roundModelStore.ts]
    roundStateMachine[roundStateMachine]
    regularQuestionMachine[regularQuestionMachine]
    catInBagMachine[catInBagMachine]
    auctionMachine[auctionMachine]
  end

  useFinalPageModel -->|"useReducer"| finalModelReducer
  finalModelReducer --> finalModelStore

  useRoundPageModel --> useRoundModelState
  useRoundModelState -->|"useReducer"| roundModelReducer
  roundModelReducer --> roundModelStore
  useRoundPageModel -->|"переходы по фазам вопроса"| roundStateMachine
  useRoundPageModel -->|"обработка ответа"| regularQuestionMachine
  useRoundPageModel -->|"кот в мешке"| catInBagMachine
  useRoundPageModel -->|"ставки и ответ"| auctionMachine
```

- **finalModelReducer** (`src/features/final/model/state/finalModelStore.ts`) — обрабатывает фазы финала (ставки, очередь ответа, таймер, раскрытие). Вызывается из `useFinalPageModel`.
- **roundModelReducer** (`src/features/round/model/state/roundModelStore.ts`) — обновляет темы, view, текущий вопрос, `runtimeState` (фаза, отвечающий, таймер, chooser), `specialState` (кот, аукцион). Вызывается из `useRoundModelState`, который использует `useRoundPageModel`.
- **roundStateMachine** — фазы обычного вопроса (idle → waiting_buzz → answering → resolved); хелперы `canPlayerAnswer`, `moveToAnsweringState`.
- **regularQuestionMachine**, **catInBagMachine**, **auctionMachine** — чистые функции (`reduce*`): по текущему состоянию и действию возвращают следующее состояние или эффект; результат применяется через действия редюсера раунда.

---

## Данные раунда: темы, вопросы, типы

```mermaid
flowchart LR
  round1Data[round1Data]
  round2Data[round2Data]
  round1Special[round1CatInBag round1Auction]
  round2Special[round2CatInBag round2Auction]
  generateLayout[generateRoundLayout]
  resolveSpecial[resolveInitialSpecialTopics]
  activeTopics[activeTopics с типами вопросов]

  round1Data --> generateLayout
  round2Data --> generateLayout
  generateLayout -->|"markTypedSpecialQuestions 2 кота 2 аукциона"| resolveSpecial
  round1Special -->|"банк для кота/аукциона раунда 1"| resolveSpecial
  round2Special -->|"банк для раунда 2"| resolveSpecial
  resolveSpecial --> activeTopics
```

- **Данные раундов** — `src/lib/game/data/round1.ts`, `round2.ts`: темы, 5 вопросов на тему, стоимости 100–500 (раунд 1) и 200–1000 (раунд 2).
- **generateRoundLayout** (`src/lib/game/generateRoundLayout.ts`) — вызывает `markTypedSpecialQuestions` из `roundLayoutInternals.ts`: случайно назначает 2 ячейки «Кот в мешке» и 2 «Аукцион» на раунд.
- **resolveInitialSpecialTopics** (`src/features/round/model/roundInitializationHelpers.ts`) — при инициализации раунда либо восстанавливает сохранённые `catInBagQuestionIds`/`auctionQuestionIds`, либо генерирует новый расклад. Результат — `activeTopics` с проставленными типами вопросов и списки id специальных вопросов для персистенции.
