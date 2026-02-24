import type {
  QuestionType,
  RoundData,
  RoundQuestion,
  RoundTopic,
} from "@/types/game";
export { round1AuctionData, round1CatInBagData } from "@/lib/game/data/round1Special";

const ROUND1_POINTS = [100, 200, 300, 400, 500] as const;

type TopicSeed = {
  id: number;
  label: string;
  questions: Array<{ question: string; answer: string | string[] }>;
};

const round1Seeds: TopicSeed[] = [
  {
    id: 1,
    label: "Стартапы",
    questions: [
      { question: "Как называется стартап с оценкой более 1 млрд долларов?", answer: ["Единорог", "Unicorn"] },
      { question: "Минимальная версия продукта для проверки гипотезы называется?", answer: ["MVP", "МВП", "ЭмВиПи"] },
      { question: "Кто обычно вкладывает деньги в стартап на ранней стадии?", answer: ["Бизнес-ангел", "Бизнес ангел", "Ангел"] },
      { question: "Показатель, который отражает скорость роста расходов/убытков стартапа?", answer: ["Burn rate", "Бёрн рейт", "Берн рейт"] },
      { question: "Как называется представление проекта инвесторам в коротком формате?", answer: ["Питч", "Pitch", "Питч-презентация"] },
    ],
  },
  {
    id: 2,
    label: "Языки программирования",
    questions: [
      { question: "Какой язык выполняется в браузере без дополнительных плагинов?", answer: ["JavaScript", "JS", "Джаваскрипт"] },
      { question: "На каком языке написан популярный фреймворк Django?", answer: ["Python", "Питон", "Пайтон"] },
      { question: "Какой язык чаще всего используют для iOS-разработки сейчас?", answer: ["Swift", "Свифт"] },
      { question: "Какой язык компилируется в байткод JVM и имеет ключевое слово class?", answer: ["Java", "Джава"] },
      { question: "Язык от Mozilla с акцентом на безопасность памяти называется?", answer: ["Rust", "Раст"] },
    ],
  },
  {
    id: 3,
    label: "Мемы",
    questions: [
      { question: "Фраза «Это фиаско, братан!» стала мемом после какого события?", answer: ["Неудачной охоты на барсука", "Охота на барсука", "Барсук"] },
      { question: "Как зовут кота из мема «Наташа, вставай, мы все уронили»?", answer: ["Кот", "Котик"] },
      { question: "Классический мем с собакой породы сиба-ину называется?", answer: ["Doge", "Дож", "Дог"] },
      { question: "Как называется мем-лягушка, часто используемая в интернете?", answer: ["Pepe", "Пепе", "Пепя"] },
      { question: "Какой мем обычно связывают с фразой «У меня лапки»?", answer: ["Кот", "Котик"] },
    ],
  },
  {
    id: 4,
    label: "Боги Древнего Египта",
    questions: [
      { question: "Бог солнца в Древнем Египте?", answer: "Ра" },
      { question: "Бог загробного мира с головой шакала?", answer: ["Анубис", "Анубис-Упуаут"] },
      { question: "Богиня магии, материнства и семьи?", answer: ["Исида", "Изида"] },
      { question: "Бог неба, часто изображаемый с головой сокола?", answer: ["Хор", "Гор", "Хорус"] },
      { question: "Бог мудрости и письма, которого изображали с головой ибиса?", answer: "Тот" },
    ],
  },
  {
    id: 5,
    label: "Художники",
    questions: [
      { question: "Кто написал «Мону Лизу»?", answer: ["Леонардо да Винчи", "Леонардо", "да Винчи"] },
      { question: "Автор картины «Звездная ночь»?", answer: ["Винсент Ван Гог", "Ван Гог", "Вангог"] },
      { question: "Какого художника называют основателем кубизма вместе с Браком?", answer: ["Пабло Пикассо", "Пикассо"] },
      { question: "Русский художник, автор «Богатыри»?", answer: ["Виктор Васнецов", "Васнецов"] },
      { question: "Норвежский художник, написавший «Крик»?", answer: ["Эдвард Мунк", "Мунк"] },
    ],
  },
  {
    id: 6,
    label: "Математика",
    questions: [
      { question: "Как называется результат сложения?", answer: "Сумма" },
      { question: "Чему равен квадрат числа 12?", answer: ["144", "сто сорок четыре"] },
      { question: "Как называется треугольник с двумя равными сторонами?", answer: ["Равнобедренный", "Равнобедренный треугольник"] },
      { question: "Сколько градусов в развернутом угле?", answer: ["180", "сто восемьдесят"] },
      { question: "Как называется отношение длины окружности к диаметру?", answer: ["Пи", "π", "число пи"] },
    ],
  },
];

function makeQuestion(
  topicId: number,
  points: number,
  indexInTopic: number,
  question: string,
  answer: string | string[],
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
