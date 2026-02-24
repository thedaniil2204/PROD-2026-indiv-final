export type FinalQuestionData = {
  topic: string;
  question: string;
  /** Один правильный ответ или массив допустимых вариантов. */
  answer: string | string[];
};

export const finalQuestionData: FinalQuestionData = {
  topic: "Технологии и логика",
  question: "Как называется структура данных с принципом Last In, First Out?",
  answer: ["Стек", "Stack", "LIFO"],
};
