import type {
  QuestionType,
  RoundData,
  RoundQuestion,
  RoundTopic,
  SpecialQuestionBankItem,
} from "@/types/game";

const ROUND2_POINTS = [200, 400, 600, 800, 1000] as const;

type TopicSeed = {
  id: number;
  label: string;
  questions: Array<{ question: string; answer: string | string[] }>;
};

const round2Seeds: TopicSeed[] = [
  { id: 1, label: "Кибербезопасность", questions: [
    { question: "Как называется попытка выманить данные через поддельные письма?", answer: ["Фишинг", "Phishing"] },
    { question: "Какой метод входа требует второй фактор подтверждения?", answer: ["Двухфакторная аутентификация", "2FA", "Двухфакторная"] },
    { question: "Вредонос, который шифрует файлы и требует выкуп?", answer: ["Ransomware", "Рансомвер", "Вымогатель"] },
    { question: "Как называется проверка уязвимостей путем имитации атаки?", answer: ["Пентест", "Pentest", "Пентестинг"] },
    { question: "Протокол защищенного соединения для сайтов?", answer: ["HTTPS", "HTTP Secure"] },
  ]},
  { id: 2, label: "Алгоритмы", questions: [
    { question: "Какая структура работает по принципу LIFO?", answer: ["Стек", "Stack"] },
    { question: "Алгоритм сортировки со средней сложностью O(n log n), делящий массив пополам?", answer: ["Сортировка слиянием", "Merge sort", "Слиянием"] },
    { question: "Обход дерева в порядке root-left-right называется?", answer: ["Preorder", "Прямой обход", "Преордер"] },
    { question: "Какой алгоритм находит кратчайшие пути при неотрицательных весах?", answer: ["Алгоритм Дейкстры", "Дейкстра", "Дейкстры"] },
    { question: "Парадигма, где задача разбивается на перекрывающиеся подзадачи с кэшем?", answer: ["Динамическое программирование", "ДП"] },
  ]},
  { id: 3, label: "Базы данных", questions: [
    { question: "Команда SQL для выборки данных?", answer: ["SELECT", "Select", "Селкт"] },
    { question: "Как называется связь один-к-одному-многим через внешний ключ?", answer: ["One-to-many", "Один ко многим", "1:N"] },
    { question: "Свойство ACID, гарантирующее выполнение транзакции целиком или никак?", answer: ["Атомарность", "Atomicity"] },
    { question: "Что обычно добавляют для ускорения поиска по колонке таблицы?", answer: ["Индекс", "Index"] },
    { question: "СУБД, где данные часто хранятся в документах JSON-подобного формата?", answer: ["MongoDB", "Монго", "МонгоДБ"] },
  ]},
  { id: 4, label: "Сети", questions: [
    { question: "Какой уровень модели OSI отвечает за маршрутизацию пакетов?", answer: ["Сетевой", "3", "Третий"] },
    { question: "Что делает DNS?", answer: ["Преобразует доменное имя в IP адрес", "Преобразование доменных имен", "Резолвит имена"] },
    { question: "Какой протокол используется для надежной доставки данных?", answer: ["TCP", "ТСП"] },
    { question: "Частная сеть поверх публичной с шифрованием называется?", answer: ["VPN", "ВПН", "Виртуальная частная сеть"] },
    { question: "Устройство, которое направляет трафик между разными сетями?", answer: ["Маршрутизатор", "Роутер", "Router"] },
  ]},
  { id: 5, label: "Операционные системы", questions: [
    { question: "Как называется изолированная среда выполнения на уровне ОС?", answer: ["Контейнер", "Container", "Docker-контейнер"] },
    { question: "Планировщик в ОС отвечает за что?", answer: ["Распределение процессорного времени", "Планирование процессов", "CPU scheduling"] },
    { question: "Как называется память, общая для всех потоков процесса?", answer: ["Куча", "Heap", "Куча памяти"] },
    { question: "Команда Linux для просмотра списка процессов?", answer: ["ps", "ПС"] },
    { question: "Механизм защиты, ограничивающий права пользователя и программ?", answer: ["Разграничение прав доступа", "Права доступа", "Access control"] },
  ]},
  { id: 6, label: "История IT", questions: [
    { question: "Кто считается автором концепции World Wide Web?", answer: ["Тим Бернерс-Ли", "Бернерс-Ли", "Berners-Lee"] },
    { question: "Как назывался первый электронный универсальный компьютер общего назначения?", answer: ["ENIAC", "ЭНИАК", "Эниак"] },
    { question: "Какую компанию основали Стив Джобс и Стив Возняк?", answer: ["Apple", "Эппл", "Яблоко"] },
    { question: "Какой язык создал Бьёрн Страуструп?", answer: ["C++", "С++", "Си плюс плюс"] },
    { question: "Как назывался поисковик компании Яндекс до бренда Яндекс?", answer: ["Яndex", "Yandex", "Яндекс"] },
  ]},
];

function makeQuestion(
  topicId: number,
  points: number,
  indexInTopic: number,
  question: string,
  answer: string | string[],
  type: QuestionType = "regular"
): RoundQuestion {
  return { id: Number(`2${topicId}${indexInTopic + 1}`), topicId, points, question, answer, type };
}

function buildTopicsFromSeeds(seeds: TopicSeed[]): RoundTopic[] {
  return seeds.map((seed) => ({
    id: seed.id,
    label: seed.label,
    questions: seed.questions.map((item, index) =>
      makeQuestion(seed.id, ROUND2_POINTS[index], index, item.question, item.answer)
    ),
  }));
}

export const round2Data: RoundData = { roundId: "2", topics: buildTopicsFromSeeds(round2Seeds) };

export const round2CatInBagData: SpecialQuestionBankItem[] = [
  { id: "cat-r2-1", label: "Астрономия", question: "Как называется ближайшая к Земле звезда?", answer: "Солнце" },
  { id: "cat-r2-2", label: "Логика", question: "Как называется утверждение, истинное при любых значениях переменных?", answer: ["Тавтология", "Tautology"] },
  { id: "cat-r2-3", label: "Спорт", question: "Сколько игроков в футбольной команде на поле?", answer: ["11", "одиннадцать"] },
  { id: "cat-r2-4", label: "Геометрия", question: "Сумма углов треугольника?", answer: ["180", "сто восемьдесят"] },
];

export const round2AuctionData: SpecialQuestionBankItem[] = [
  { id: "auction-r2-1", label: "Физика", question: "Единица силы в СИ?", answer: ["Ньютон", "Newton", "Н"] },
  { id: "auction-r2-2", label: "Биология", question: "Органелла, где синтезируется АТФ?", answer: ["Митохондрия", "Митохондрии"] },
  { id: "auction-r2-3", label: "Химия", question: "Самый легкий химический элемент?", answer: ["Водород", "H", "Hydrogen"] },
  { id: "auction-r2-4", label: "История", question: "В каком веке началась Французская революция?", answer: ["18", "XVIII", "восемнадцатый"] },
];
