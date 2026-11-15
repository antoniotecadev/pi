const fs = require('fs');
const path = require('path');

const input = path.resolve(__dirname, 'fontes', 'perguntas_limpo.md');
const output = path.resolve(__dirname, '..', 'data', 'cataloged-questions.json');

const source = fs.readFileSync(input, 'utf8');
const blocks = source.split(/(?=^\*\*\d+\.\s)/m).filter(Boolean);

const categories = {
  'mintrans-transportes': { label: 'Transportes e MINTRANS', recommendedFor: ['mintrans'] },
  'minint-seguranca': { label: 'Segurança, MININT e Forças de Segurança', recommendedFor: ['minint'] },
  'minsa-saude': { label: 'Saúde e MINSA', recommendedFor: ['minsa'] },
  'med-educacao': { label: 'Educação e MED', recommendedFor: ['med'] },
  'direito-administracao': { label: 'Direito e Administração Pública', recommendedFor: ['minint', 'minsa', 'med', 'geral'] },
  'economia-financas': { label: 'Economia, Finanças e Tributação', recommendedFor: ['agt', 'bna', 'inss', 'geral'] },
  'gestao-marketing': { label: 'Gestão, Recursos Humanos e Marketing', recommendedFor: ['geral'] },
  'portugues': { label: 'Língua Portuguesa', recommendedFor: ['geral', 'med'] },
  'matematica-raciocinio': { label: 'Matemática e Raciocínio Lógico', recommendedFor: ['geral', 'med'] },
  'informatica-tic': { label: 'Informática e TIC', recommendedFor: ['geral'] },
  'ciencias-naturais': { label: 'Ciências Naturais', recommendedFor: ['minsa', 'med', 'geral'] },
  'relacoes-internacionais': { label: 'Relações Internacionais e Diplomacia', recommendedFor: ['geral'] },
  'cultura-geral': { label: 'Cultura Geral, História e Geografia', recommendedFor: ['geral'] },
  'geral': { label: 'Conhecimentos Gerais', recommendedFor: ['geral'] },
};

const rules = [
  ['mintrans-transportes', /\b(mintrans|transportes?|aviação|aeroporto|ferrovi|rodovi|portuári|marítim|concessões?)\b/],
  ['minint-seguranca', /\b(minint|polícia|policial|criminal|migração|bombeiro|penitenci|segurança pública|forças de segurança)\b/],
  ['minsa-saude', /\b(minsa|saúde|médic[oa]|enferm|hospital|doença|malária|tuberculose|hiv|farmac|paciente|clínic)\b/],
  ['med-educacao', /\b(educação|ensino|professor|pedagog|didátic|currícul|escola|aluno|aprendizagem|classe)\b/],
  ['economia-financas', /\b(economia|financeir|finanças?|contabil|imposto|tribut|iva|irt|pib|inflação|banco|investimento|aip[e]?x|bodiva|orçamento|auditor)\b/],
  ['informatica-tic', /\b(informátic|computador|excel|software|hardware|internet|tecnologia|tic|digital|sistema de informação)\b/],
  ['matematica-raciocinio', /\b(probabilidade|percentagem|percentual|sequência|equação|número|cálculo|lógica|múltiplo|fração|estatístic|média|geometr)\b/],
  ['portugues', /\b(plural|singular|verbo|adjectivo|substantivo|ortograf|gramátic|sílaba|sinónim|antónim|palavra|oração|fonétic|morfolog)\b/],
  ['relacoes-internacionais', /\b(onu|diplom|tratado|convenção de viena|mercosul|união africana|relações internacionais|embaixad)\b/],
  ['direito-administracao', /\b(constituição|lei n|decreto|tribunal|jurídic|direito|administração pública|função pública|probidade|concurso público|assembleia nacional|ministério|governo|presidente|magistrad|eleitoral|órgão)\b/],
  ['gestao-marketing', /\b(gestão|marketing|recursos humanos|liderança|swot|publicidade|comunicação|organização|competência|negociação|conflito|empreendedor)\b/],
  ['ciencias-naturais', /\b(químic|físic|biolog|planeta|sistema solar|corpo humano|bactér|contaminação|energia|átomo|célula|água)\b/],
  ['cultura-geral', /\b(angola|província|capital|rio|história|geografia|unesco|património|cultura|literatura|desporto|mundo|país)\b/],
];

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function classify(question, options) {
  const text = normalize(`${question} ${options.join(' ')}`);
  for (const [slug, pattern] of rules) {
    if (new RegExp(normalize(pattern.source), pattern.flags).test(text)) return slug;
  }
  return 'geral';
}

function parseBlock(block) {
  const questionMatch = block.match(/^\*\*(\d+)\.\s*([\s\S]*?)\*\*\s*\n/);
  const answerMatch = block.match(/\*\*Resposta:\s*([A-D])\*\*/i);
  if (!questionMatch || !answerMatch) return null;

  const options = [...block.matchAll(/^([A-D])\)\s*(.*)$/gm)]
    .map(([, id, text]) => ({ id: id.toLowerCase(), texto: text.trim() }))
    .filter((option) => option.texto.length > 0);
  if (options.length < 2) return null;

  const pergunta = questionMatch[2].replace(/\s+/g, ' ').trim();
  const categoria = classify(pergunta, options.map((option) => option.texto));
  const correta = answerMatch[1].toLowerCase();

  return {
    id: `source-${questionMatch[1]}`,
    pergunta,
    opcoes: options,
    correta,
    explicacao: `Resposta correta: ${correta.toUpperCase()}.`,
    trecho: `Pergunta importada de perguntas_limpo.md — categoria: ${categories[categoria].label}.`,
    categoria,
  };
}

const questions = blocks.map(parseBlock).filter(Boolean);
const grouped = Object.fromEntries(Object.keys(categories).map((slug) => [slug, []]));
for (const question of questions) grouped[question.categoria].push(question);

const result = {
  source: 'perguntas_limpo.md',
  generatedAt: new Date().toISOString(),
  total: questions.length,
  categories,
  questions: grouped,
};

fs.writeFileSync(output, `${JSON.stringify(result)}\n`, 'utf8');
console.log(`Cataloged ${questions.length} questions into ${Object.keys(categories).length} categories.`);
for (const [slug, entries] of Object.entries(grouped)) console.log(`${slug}: ${entries.length}`);
