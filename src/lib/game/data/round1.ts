import type {
  QuestionType,
  RoundData,
  RoundQuestion,
  RoundTopic,
  SpecialQuestionBankItem,
} from "@/types/game";

const ROUND1_POINTS = [100, 200, 300, 400, 500] as const;
const ROUND1_CAT_IN_BAG_IDS = new Set<number>([13, 45]);
const ROUND1_AUCTION_IDS = new Set<number>([24, 52]);

type TopicSeed = {
  id: number;
  label: string;
  questions: Array<{ question: string; answer: string }>;
};

const round1Seeds: TopicSeed[] = [
  {
    id: 1,
    label: "Стартапы",
    questions: [
      { question: "Как называется стартап с оценкой более 1 млрд долларов?", answer: "Единорог" },
      { question: "Минимальная версия продукта для проверки гипотезы называется?", answer: "MVP" },
      { question: "Кто обычно вкладывает деньги в стартап на ранней стадии?", answer: "Бизнес-ангел" },
      { question: "Показатель, который отражает скорость роста расходов/убытков стартапа?", answer: "Burn rate" },
      { question: "Как называется представление проекта инвесторам в коротком формате?", answer: "Питч" },
    ],
  },
  {
    id: 2,
    label: "Языки программирования",
    questions: [
      { question: "Какой язык выполняется в браузере без дополнительных плагинов?", answer: "JavaScript" },
      { question: "На каком языке написан популярный фреймворк Django?", answer: "Python" },
      { question: "Какой язык чаще всего используют для iOS-разработки сейчас?", answer: "Swift" },
      { question: "Какой язык компилируется в байткод JVM и имеет ключевое слово class?", answer: "Java" },
      { question: "Язык от Mozilla с акцентом на безопасность памяти называется?", answer: "Rust" },
    ],
  },
  {
    id: 3,
    label: "Мемы",
    questions: [
      { question: "Фраза «Это фиаско, братан!» стала мемом после какого события?", answer: "Неудачной охоты на барсука" },
      { question: "Как зовут кота из мема «Наташа, вставай, мы все уронили»?", answer: "Кот" },
      { question: "Классический мем с собакой породы сиба-ину называется?", answer: "Doge" },
      { question: "Как называется мем-лягушка, часто используемая в интернете?", answer: "Pepe" },
      { question: "Какой мем обычно связывают с фразой «У меня лапки»?", answer: "Кот" },
    ],
  },
  {
    id: 4,
    label: "Боги Древнего Египта",
    questions: [
      { question: "Бог солнца в Древнем Египте?", answer: "Ра" },
      { question: "Бог загробного мира с головой шакала?", answer: "Анубис" },
      { question: "Богиня магии, материнства и семьи?", answer: "Исида" },
      { question: "Бог неба, часто изображаемый с головой сокола?", answer: "Хор" },
      { question: "Бог мудрости и письма, которого изображали с головой ибиса?", answer: "Тот" },
    ],
  },
  {
    id: 5,
    label: "Художники",
    questions: [
      { question: "Кто написал «Мону Лизу»?", answer: "Леонардо да Винчи" },
      { question: "Автор картины «Звездная ночь»?", answer: "Винсент Ван Гог" },
      { question: "Какого художника называют основателем кубизма вместе с Браком?", answer: "Пабло Пикассо" },
      { question: "Русский художник, автор «Богатыри»?", answer: "Виктор Васнецов" },
      { question: "Норвежский художник, написавший «Крик»?", answer: "Эдвард Мунк" },
    ],
  },
  {
    id: 6,
    label: "Математика",
    questions: [
      { question: "Как называется результат сложения?", answer: "Сумма" },
      { question: "Чему равен квадрат числа 12?", answer: "144" },
      { question: "Как называется треугольник с двумя равными сторонами?", answer: "Равнобедренный" },
      { question: "Сколько градусов в развернутом угле?", answer: "180" },
      { question: "Как называется отношение длины окружности к диаметру?", answer: "Пи" },
    ],
  },
];

function makeQuestion(
  topicId: number,
  points: number,
  indexInTopic: number,
  question: string,
  answer: string,
  type: QuestionType = "regular"
): RoundQuestion {
  return {
    id: Number(`${topicId}${indexInTopic + 1}`),
    topicId,
    points,
    question,
    answer,
    type,
  };
}

function buildTopicsFromSeeds(seeds: TopicSeed[]): RoundTopic[] {
  return seeds.map((seed) => ({
    id: seed.id,
    label: seed.label,
    questions: seed.questions.map((item, index) =>
      makeQuestion(seed.id, ROUND1_POINTS[index], index, item.question, item.answer)
    ),
  }));
}

export const round1Data: RoundData = {
  roundId: "1",
  topics: buildTopicsFromSeeds(round1Seeds),
};

export { ROUND1_POINTS };

function getRound1QuestionType(questionId: number): QuestionType {
  if (ROUND1_CAT_IN_BAG_IDS.has(questionId)) return "cat_in_bag";
  if (ROUND1_AUCTION_IDS.has(questionId)) return "auction";
  return "regular";
}

round1Data.topics = round1Data.topics.map((topic) => ({
  ...topic,
  questions: topic.questions.map((question) => ({
    ...question,
    type: getRound1QuestionType(question.id),
  })),
}));

export const round1CatInBagData: SpecialQuestionBankItem[] = [
  {
    id: "cat-r1-1",
    label: "Космос",
    question: "Какая планета в Солнечной системе известна своими яркими кольцами?",
    answer: "Сатурн",
  },
  {
    id: "cat-r1-2",
    label: "Кино",
    question: "Как зовут волшебника-наставника Гарри Поттера в Хогвартсе?",
    answer: "Альбус Дамблдор",
  },
  {
    id: "cat-r1-3",
    label: "Музыка",
    question: "Сколько струн у классической гитары?",
    answer: "Шесть",
  },
  {
    id: "cat-r1-4",
    label: "География",
    question: "Какой океан самый большой на Земле?",
    answer: "Тихий океан",
  },
];

export const round1AuctionData: SpecialQuestionBankItem[] = [
  {
    id: "auction-r1-1",
    label: "Технологии",
    question: "Как расшифровывается аббревиатура CPU?",
    answer: "Central Processing Unit",
  },
  {
    id: "auction-r1-2",
    label: "История",
    question: "В каком году началась Великая Отечественная война?",
    answer: "1941",
  },
  {
    id: "auction-r1-3",
    label: "Литература",
    question: "Кто написал роман \"Преступление и наказание\"?",
    answer: "Федор Достоевский",
  },
  {
    id: "auction-r1-4",
    label: "Биология",
    question: "Какой орган человека отвечает за перекачку крови?",
    answer: "Сердце",
  },
];
