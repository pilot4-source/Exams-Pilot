export interface DemoQuestion {
  id: string | number;
  question: string;
  answer: string;
}

export const demoQuestions: Readonly<Record<string, readonly DemoQuestion[]>> = {};
