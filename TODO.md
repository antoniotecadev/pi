# TODO: Smart Reader + Quiz History — Dados Dinâmicos por Concurso

## Etapas — Data Layer (contest-materials.ts)

- [x] 1. Adicionar `ReaderChapterContent` e `QuizQuestion` interfaces em `data/contest-materials.ts`
- [x] 2. Adicionar `getContestChapterContent(contestId, chapterNumero)` com conteúdo real MININT, MED, MINSA
- [x] 3. Adicionar `getContestQuizQuestions(contestId, chapterNumero)` com perguntas reais por capítulo

## Etapas — Smart Reader Client

- [x] 4. Modificar `SmartReaderClient.tsx` — ler concurso do localStorage e dados dinâmicos
- [x] 5. Substituir `chapters` estático por capítulos reais do concurso ativo
- [x] 6. Substituir `chapterContent` estático por conteúdo do capítulo do concurso
- [x] 7. Header dinâmico com sigla, área e capítulo do concurso
- [x] 8. Passar `contestId` e `chapterId` ao `ReaderQuiz`

## Etapas — Quiz History

- [x] 9. Modificar `QuizHistoryClient.tsx` — ler concurso ativo do localStorage
- [x] 10. Carregar quizzes específicos do concurso ativo

## Etapas — ReaderQuiz

- [x] 11. Modificar `ReaderQuiz.tsx` — aceitar props `contestId` e `chapterId`
- [x] 12. Carregar perguntas via `getContestQuizQuestions(contestId, chapterId)`
