# TODO - Expansão de Conteúdos por Sub-Carreira

## Progresso

- [x] Auditoria completa do repositório
- [x] Aprovação do plano de expansão
- [x] Criar ficheiro `data/sub-career-content.ts` com:
  - [x] Interfaces e tipos
  - [x] **MINSA** - Conteúdos, quizzes e knowledge gaps
    - [x] Médico Geral (5 capítulos + 6 quizzes + 3 gaps)
    - [x] Enfermeiro (5 capítulos + 5 quizzes + 2 gaps)
    - [x] Farmacêutico (5 capítulos + 5 quizzes + 2 gaps)
    - [x] Laboratorista Clínico (5 capítulos + 5 quizzes + 2 gaps)
    - [x] Técnico de Administração Clínica (5 capítulos + 5 quizzes + 2 gaps)
  - [x] **MED** - Conteúdos, quizzes e knowledge gaps
    - [x] Ensino Primário (5 capítulos + 5 quizzes + 2 gaps)
    - [x] Ensino Secundário 1º/2º Ciclo (5 capítulos + 5 quizzes + 2 gaps)
    - [x] Professor de Matemática (5 capítulos + 5 quizzes + 1 gap)
    - [x] Professor de Língua Portuguesa (5 capítulos + 5 quizzes + 1 gap)
    - [x] Professor de Ciências Naturais (5 capítulos + 5 quizzes + 1 gap)
    - [x] Professor de História (5 capítulos + 5 quizzes + 2 gaps) CONFIRMADO NOVO
    - [x] Professor de Geografia (5 capítulos + 5 quizzes + 2 gaps) CONFIRMADO NOVO
    - [x] Professor de Física e Química (5 capítulos + 5 quizzes + 2 gaps) CONFIRMADO NOVO
  - [x] **MININT** - Conteúdos, quizzes e knowledge gaps
    - [x] Polícia Nacional (5 capítulos + 5 quizzes + 2 gaps)
    - [x] SIC (5 capítulos + 5 quizzes + 2 gaps)
    - [x] SME (5 capítulos + 5 quizzes + 2 gaps)
    - [x] SPCB (5 capítulos + 5 quizzes + 2 gaps)
    - [x] SPE (5 capítulos + 5 quizzes + 2 gaps) CONFIRMADO quizzes adicionados
  - [x] Funções de acesso público (6 funções exportadas)
  - [x] Bugs corrigidos: medPortuguesData (quizzes/gaps), minintSPCBData (gaps), minintSMEData (nome)
- [x] Integrar `sub-career-content.ts` no `contest-materials.ts`
- [x] Atualizar `SmartReaderClient.tsx` para usar conteúdo por sub-carreira
- [x] Atualizar `ReaderQuiz.tsx` para usar quizzes por sub-carreira
- [x] Atualizar `KnowledgeGapAnalyzer.tsx` para usar gaps por sub-carreira

## Resumo do ficheiro `data/sub-career-content.ts`

| Ministério | Sub-Carreiras | Capítulos | Quizzes | Gaps |
|------------|--------------|-----------|---------|------|
| MINSA | 5 | 25 | 26 | 11 |
| MED | 8 | 40 | 40 | 13 |
| MININT | 5 | 25 | 25 | 10 |
| **Total** | **18** | **90** | **91** | **34** |

