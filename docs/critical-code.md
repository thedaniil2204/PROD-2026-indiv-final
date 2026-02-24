# Критичные части кода

Краткое описание важных участков с указанием файлов и логики.

---

## 1. Восстановление игры после перезагрузки

При открытии корневой страницы `/` проверяется, есть ли сохранённая игра. Если да — пользователь перенаправляется на соответствующий экран (финал, раунд 2 или раунд 1), чтобы не терять прогресс.

**Файл:** [src/features/start/model/useStartPageModel.helpers.ts](../src/features/start/model/useStartPageModel.helpers.ts)

Функция `getResumeRoute()` по очереди проверяет: есть ли данные финала (`loadFinalState()`), есть ли состояние раунда 2 (`loadRoundState("2")`), есть ли состояние раунда 1 (`loadRoundState("1")`). Возвращает маршрут `/final/`, `/round/2/` или `/round/1/`, либо `null`, если игры нет. Вызов происходит в `useStartPageModel` при монтировании (в `useEffect` с `getResumeRoute()`); при ненулевом маршруте выполняется `router.replace(route)`. Параметр `?skipResume=1` в URL отключает восстановление (например, после «Играть снова»), чтобы вернуться на экран подготовки.

---

## 2. Сохранение состояния раунда

Состояние раунда (текущий экран — табло или вопрос, выбранный вопрос, сыгранные ячейки, фаза вопроса, отвечающий, ставки аукциона/кота и т.д.) сохраняется в localStorage при каждом изменении. После перезагрузки страницы раунд восстанавливается с того же места.

**Файлы:**

- [src/features/round/model/useRoundPersistence.ts](../src/features/round/model/useRoundPersistence.ts) — хук вызывает `saveRoundState(roundId, state)` в `useEffect` при изменении зависимостей (view, currentQuestionId, answeredCellKeys, runtimeState, specialState).
- [src/lib/storage/gameStorage.ts](../src/lib/storage/gameStorage.ts) — `saveRoundState` и `loadRoundState`: ключ `tvgame:v1:round:{roundId}`, сериализация объекта `RoundState` (в т.ч. questionPhase, activeResponderId, failedResponderIds, chooserPlayerId, данные кота/аукциона, catInBagQuestionIds, auctionQuestionIds).
- [src/features/round/model/useRoundInitialization.ts](../src/features/round/model/useRoundInitialization.ts) — при монтировании страницы раунда загружаются игроки и состояние раунда; при наличии сохранённого состояния восстанавливаются темы с типами вопросов, view, текущий вопрос, фаза, таймер и т.д. через `buildRestoredRuntimeState` и `buildRestoredSpecialState`.

---

## 3. Право ответа и запрет повторного ответа

В обычном вопросе каждый игрок может нажать свою клавишу только один раз за вопрос. После неверного ответа этот игрок не может снова захватить ответ по клавише.

**Файлы:**

- [src/features/round/model/roundStateMachine.ts](../src/features/round/model/roundStateMachine.ts) — функция `canPlayerAnswer(playerId, failedResponderIds)`: возвращает `true`, только если игрок не входит в список `failedResponderIds`. При неверном ответе id игрока добавляется в `failedResponderIds`; при переходе к следующему вопросу список сбрасывается.
- [src/features/round/model/effects/useRoundBuzzHotkeysEffect.ts](../src/features/round/model/effects/useRoundBuzzHotkeysEffect.ts) — обработчик `keydown` в фазе `waiting_buzz` ищет игрока по нажатой клавише и проверяет `canPlayerAnswer(player.id, failedResponderIds)`. Только при `true` право ответа передаётся этому игроку.

---

## 4. Правило ва-банк в аукционе

В аукционе игрок может сделать ставку, равную всему своему счёту (ва-банк). Такую ставку другой игрок может перебить только своей полной ставкой (тоже ва-банк), а не произвольной большей суммой.

**Файл:** [src/features/round/model/machines/auctionMachine.ts](../src/features/round/model/machines/auctionMachine.ts)

В `reduceAuctionBid`: вычисляется, является ли текущий лидер «ва-банком» — `isLeaderAllIn = (leader && auctionCurrentBid === leader.score)`. Если да и новый участник ставит не весь свой счёт (`context.bid !== bidder.score`), ставка отклоняется (`return null`). Таким образом, перебить ва-банк можно только ставкой `bidder.score`. Минимальная ставка — номинал вопроса или текущая ставка + 1; максимальная — счёт делающего ставку (`context.bid > bidder.score` тоже недопустима).

---

## 5. Улучшенная проверка ответа

Ответ игрока сравнивается с эталоном с учётом нормализации строк и допустимых опечаток; в вопросе может быть несколько правильных вариантов (например, «Ван Гог» и «Винсент Ван Гог»).

**Файл:** [src/lib/game/answerCheck.ts](../src/lib/game/answerCheck.ts)

- `normalizeAnswer(value)` — приведение к нижнему регистру, замена ё на е, схлопывание пробелов, удаление ведущих/концевых знаков пунктуации и пробелов.
- `levenshteinDistance(a, b)` — расстояние Левенштейна между двумя строками.
- `isAnswerCorrectSingle(userAnswer, correctAnswer)` — после нормализации точное совпадение даёт «верно»; для строк от 3 символов допускается опечатка: для коротких (до 6 символов) — расстояние не более 1, для длинных — не более 2.
- `isAnswerCorrect(userAnswer, correctAnswer)` — если эталон задан массивом вариантов, ответ считается верным, если совпал хотя бы с одним вариантом через `isAnswerCorrectSingle`.

Используется при проверке ответов в раунде и финале (в т.ч. в машинах состояний и в `submitAnswerAppliers`, `finalModelHelpers`).

---

## 6. Назначение специальных вопросов (кот в мешке, аукцион)

В каждом раунде ровно 2 ячейки становятся «Кот в мешке» и 2 — «Аукцион»; выбор ячеек случайный и фиксируется при инициализации раунда (и при восстановлении из сохранения).

**Файлы:**

- [src/features/round/model/roundInitializationHelpers.ts](../src/features/round/model/roundInitializationHelpers.ts) — `resolveInitialSpecialTopics(baseTopics, restoredState)`: если в `restoredState` уже есть `catInBagQuestionIds` и `auctionQuestionIds` (восстановление после перезагрузки), они используются без изменений. Иначе вызывается `generateRoundLayout` с опциями `{ catInBagCount: 2, auctionCount: 2 }`; из результата собираются id специальных вопросов и применяются к темам через `applySpecialQuestionTypes`.
- [src/lib/game/roundLayoutInternals.ts](../src/lib/game/roundLayoutInternals.ts) — `markTypedSpecialQuestions(topics, catInBagCount, auctionCount)`: все вопросы раунда перемешиваются, первые `catInBagCount` ячеек получают тип `cat_in_bag`, следующие `auctionCount` — `auction`, остальные остаются `regular`. В результате на табло в случайных местах оказываются 2 «кота» и 2 аукциона; эти id сохраняются в состоянии раунда и в localStorage для консистентности после перезагрузки.
