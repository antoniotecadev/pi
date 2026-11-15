import 'server-only';

import { createCipheriv, createECDH, createHash, randomBytes } from 'crypto';
import { gzipSync } from 'zlib';
import {
  getContestChapterContent,
  getContestMaterialData,
  getContestQuizQuestions,
  getContestSubCareerChapters,
  getContestSubCareerQuizzes,
} from '@/data/contest-materials';
import { getSubCareersForContest, PUBLISHED_CONTEST_IDS } from '@/data/contest-meta';
import { getExamPool } from '@/lib/exam/engine';

export const OFFLINE_PACK_VERSION = 1;
/** Tempo máximo de uso offline sem revalidar a licença no servidor. */
export const OFFLINE_PACK_TTL_DAYS = 14;
export const OFFLINE_MAX_DEVICES = 2;
export const OFFLINE_CONTESTS = PUBLISHED_CONTEST_IDS;

/** Chave pública ECDH P-256 em formato "raw" não comprimido (65 bytes). */
export function parseDevicePublicKey(value: unknown): Buffer | null {
  try {
    const raw = Buffer.from(String(value || ''), 'base64url');
    return raw.length === 65 && raw[0] === 0x04 ? raw : null;
  } catch {
    return null;
  }
}

export function deviceIdFor(publicKey: Buffer): string {
  return createHash('sha256').update(publicKey).digest('hex').slice(0, 40);
}

/** Dados autenticados (AAD): impedem trocar pacotes entre aparelhos/concursos. */
export function packAad(deviceId: string, contestId: string) {
  return `prep-offline|v${OFFLINE_PACK_VERSION}|${deviceId}|${contestId}`;
}

/**
 * Cifra o pacote para um aparelho específico: ECDH efémero (servidor) +
 * chave do aparelho → segredo partilhado de 256 bits usado como chave
 * AES-256-GCM. No browser, a mesma chave é obtida com WebCrypto
 * (deriveKey ECDH → AES-GCM, não exportável), sem nunca expor bytes ao JS.
 */
export function encryptForDevice(devicePublicKey: Buffer, aad: string, plaintext: string, options: { gzip?: boolean } = {}) {
  // Comprimir ANTES de cifrar: dados cifrados não comprimem, e cada KB conta
  // nos dados móveis. O browser descomprime com DecompressionStream.
  const payload = options.gzip ? gzipSync(Buffer.from(plaintext, 'utf8'), { level: 9 }) : Buffer.from(plaintext, 'utf8');
  const ecdh = createECDH('prime256v1');
  ecdh.generateKeys();
  const secret = ecdh.computeSecret(devicePublicKey); // lança se o ponto for inválido
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  cipher.setAAD(Buffer.from(aad, 'utf8'));
  const encrypted = Buffer.concat([cipher.update(payload), cipher.final(), cipher.getAuthTag()]);
  secret.fill(0);
  return {
    serverPublicKey: ecdh.getPublicKey().toString('base64url'),
    iv: iv.toString('base64url'),
    data: encrypted.toString('base64'),
    compressed: Boolean(options.gzip),
  };
}

/** Conteúdo completo de um concurso para estudo offline (só Premium). */
export function buildPackContent(contestId: string) {
  const material = getContestMaterialData(contestId);
  const chapters = material.chapters.map(({ id, numero, titulo }, index) => ({
    id,
    numero,
    titulo,
    concluido: false,
    atual: index === 0,
  }));

  const chapterContents = chapters
    .map((chapter) => getContestChapterContent(contestId, chapter.numero))
    .filter((content): content is NonNullable<typeof content> => content !== null);

  const quizzes = Object.fromEntries(chapters.map((chapter) => [chapter.id, getContestQuizQuestions(contestId, chapter.id)]));

  const subCareers = getSubCareersForContest(contestId).map((key) => ({
    key,
    chapters: getContestSubCareerChapters(contestId, key),
    quizzes: getContestSubCareerQuizzes(contestId, key),
  }));

  return {
    meta: {
      contestId,
      activeContest: material.activeContest,
      chapters,
      extraTitles: [],
      subCareers: subCareers.map(({ key, chapters: list }) => ({
        key,
        chapters: list.map(({ id, numero, titulo, duracao }) => ({ id, numero, titulo, duracao })),
      })),
    },
    chapterContents,
    quizzes,
    subCareers,
    exam: contestId === 'minint' ? getExamPool() : [],
  };
}
