/**
 * Abre o leitor com uma navegação normal da página (não a navegação interna
 * do Next). No iPhone/iPad, a navegação interna para o leitor podia ficar
 * presa sem dar sinal — o toque em "Estudar" parecia não fazer nada. Uma
 * navegação completa funciona sempre e o leitor lê o capítulo do endereço.
 */
export function openReader(capitulo?: number) {
  const url = capitulo ? `/smart-reader-interface?capitulo=${capitulo}` : '/smart-reader-interface';
  window.location.assign(url);
}
