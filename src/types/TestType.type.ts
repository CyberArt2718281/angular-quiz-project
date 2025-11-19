export type TestResultType = {
  id: number,
  name: string,
  questions: Array<TestQuestionsType>
}
export type TestQuestionsType = {
  id: number,
  question: string,
  answers: Array<TestAnswerType>
}

export type TestAnswerType = {
  id: number,
  answer: string,
}

