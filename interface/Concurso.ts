import { Area } from './Area';

export interface Concurso {
  id: string;
  sigla: string;
  nome: string;
  ministerio: string;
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
