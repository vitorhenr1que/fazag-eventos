// A correspondência de URLs mantém intactos os links nos textos cadastrados.
const urlOuMarcaAnterior = /(https?:\/\/[^\s<>"']+)|(^|[^a-zÀ-ÖØ-öø-ÿ0-9_@./-])fazag(?![a-zÀ-ÖØ-öø-ÿ0-9_@/-]|\.[a-zÀ-ÖØ-öø-ÿ0-9])/gi

export function textoComMarcaAtual(texto: string | null | undefined): string {
    return texto?.replace(urlOuMarcaAnterior, (_valor, url, prefixo) => url ?? `${prefixo}UNIFAZAG`) ?? ''
}
