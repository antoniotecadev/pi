import { Area } from './Area';

export interface Concurso {
  id: string;
  sigla: string;
  nome: string;
  ministerio: string;
  candidatos: string;
  disciplinas: number;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  icon: string;
  areas: Area[];
  destaque?: boolean;
  emDecorrer?: boolean;
  statusTexto?: string;
}