'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { apiFetch } from '@/lib/api-client'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { CheckCircle, Clock, Award, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { Skeleton } from '@/components/ui/skeleton'

export default function MinhasInscricoes({ somenteCertificados = false }: { somenteCertificados?: boolean }) {
    const [inscricoes, setInscricoes] = useState<any[]>([])
    const [preservados, setPreservados] = useState<{ id: string; nomeEvento: string; cargaHorariaTotal: number | null; codigoValidacao: string }[]>([])
    const [loading, setLoading] = useState(true)
    const [generatingId, setGeneratingId] = useState<string | null>(null)

    const loadInscricoes = async () => {
        try {
            const res = await apiFetch('/api/minhas-inscricoes', { cache: 'no-store' })
            const json = await res.json()
            if (!res.ok) throw new Error(json.error?.message || 'Não foi possível carregar suas inscrições')
            setInscricoes(json.data)
            setPreservados(json.certificadosPreservados || [])
        } catch (error) { toast.error(error instanceof Error ? error.message : 'Erro de conexão') }
        finally { setLoading(false) }
    }

    useEffect(() => {
        void loadInscricoes()
        const refresh = () => { if (document.visibilityState === 'visible') void loadInscricoes() }
        window.addEventListener('focus', refresh)
        document.addEventListener('visibilitychange', refresh)
        const timer = window.setInterval(refresh, 60_000)
        return () => {
            window.clearInterval(timer)
            window.removeEventListener('focus', refresh)
            document.removeEventListener('visibilitychange', refresh)
        }
    }, [])

    const handleGerarCertificado = async (inscricaoId: string) => {
        setGeneratingId(inscricaoId)
        try {
            const res = await apiFetch(`/api/inscricoes/${inscricaoId}/certificado/emitir`, {
                method: 'POST'
            })
            const json = await res.json()
            if (res.ok) {
                toast.success('Certificado gerado com sucesso!')
                loadInscricoes()
            } else {
                toast.error(json.error?.message || 'Erro ao gerar certificado')
            }
        } catch (err) {
            toast.error('Erro de conexão')
        } finally {
            setGeneratingId(null)
        }
    }

    const totalHoras = inscricoes.reduce((acc, insc) => acc + (insc.certificado?.cargaHorariaTotal || 0), 0) + preservados.reduce((total, certificado) => total + (certificado.cargaHorariaTotal || 0), 0);
    const totalCertificados = inscricoes.filter(insc => !!insc.certificado).length + preservados.length;
    const inscricoesVisiveis = somenteCertificados
        ? inscricoes.filter(insc => insc.certificado || insc.certificacao?.liberado)
        : inscricoes
    const mostrarEstadoVazio = inscricoesVisiveis.length === 0 && (!somenteCertificados || preservados.length === 0)

    return (
        <div className="container py-8 max-w-4xl mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <h1 className="text-3xl font-bold">{somenteCertificados ? 'Meus Certificados' : 'Minhas Inscrições'}</h1>
                {!loading && (inscricoesVisiveis.length > 0 || preservados.length > 0) && (
                    <div className="flex gap-3 w-full md:w-auto">
                        <div className="flex-1 md:flex-none bg-white p-3 px-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
                            <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-1">Total de Horas</p>
                                <p className="text-xl font-black text-slate-700 leading-none">{Math.round(totalHoras)}h</p>
                            </div>
                        </div>
                        <div className="flex-1 md:flex-none bg-white p-3 px-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
                            <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                                <Award size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-1">Certificados</p>
                                <p className="text-xl font-black text-slate-700 leading-none">{totalCertificados}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="grid gap-4">
                    {Array(3).fill(0).map((_, i) => (
                        <Card key={i}>
                            <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                                <div className="space-y-2 w-full md:w-2/3">
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                    <div className="flex gap-2">
                                        <Skeleton className="h-5 w-24 rounded-full" />
                                        <Skeleton className="h-5 w-24 rounded-full" />
                                    </div>
                                </div>
                                <div className="flex gap-3 w-full md:w-auto">
                                    <Skeleton className="h-10 w-24" />
                                    <Skeleton className="h-10 w-24" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : mostrarEstadoVazio ? (
                <div className="text-center py-16 border-2 border-dashed rounded-2xl bg-slate-50/50">
                    <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        {somenteCertificados ? <Award className="text-slate-400" size={32} /> : <Clock className="text-slate-400" size={32} />}
                    </div>
                    <p className="text-slate-500 font-medium mb-6">
                        {somenteCertificados ? 'Você ainda não tem certificados disponíveis.' : 'Você ainda não se inscreveu em nenhum evento.'}
                    </p>
                    <Button asChild size="lg" className="font-bold shadow-lg">
                        {somenteCertificados
                            ? <Link href="/minhas-inscricoes">Minhas Inscrições</Link>
                            : <Link href="/eventos">Explorar Eventos</Link>}
                    </Button>
                </div>
            ) : inscricoesVisiveis.length > 0 && (
                <div className="space-y-4">
                    {inscricoesVisiveis.map((insc) => {
                        const temPresenca = insc.certificacao?.temPresenca;
                        const podeGerarCertificado = !insc.certificado && insc.certificacao?.liberado;

                        return (
                            <Card key={insc.id} className="overflow-hidden border-none shadow-md bg-white">
                                <CardContent className="p-0 flex flex-col md:flex-row">
                                    {insc.evento.bannerUrl ? (
                                        <div className="w-full md:w-32 lg:w-48 aspect-video md:aspect-auto overflow-hidden">
                                            <img
                                                src={insc.evento.bannerUrl}
                                                alt={insc.evento.nome}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className={`w-2 md:w-1 ${insc.status === 'CONFIRMADA' ? 'bg-green-500' : 'bg-amber-500'}`} />
                                    )}
                                    <div className="p-6 flex-1 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-lg text-slate-800">{insc.evento.nome}</h3>
                                            <p className="text-sm text-slate-500 mb-3 flex items-center gap-2">
                                                <span>Realizado em {formatDate(insc.evento.dataInicio, 'dd/MM/yyyy')}</span>
                                                {insc.evento.tipo === 'PAGO' && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="font-semibold text-slate-700">R$ {Number(insc.evento.preco || 0).toFixed(2)}</span>
                                                    </>
                                                )}
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {insc.status === 'PENDENTE' ? (
                                                    <span className="inline-flex items-center text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                                                        <Clock size={12} className="mr-1" /> Aguardando Pagamento
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700 border border-green-200">
                                                        <CheckCircle size={12} className="mr-1" /> Confirmada
                                                    </span>
                                                )}

                                                {insc.certificado ? (
                                                    <span className="inline-flex items-center text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                                                        <Award size={12} className="mr-1" /> Certificado Disponível
                                                    </span>
                                                ) : insc.status === 'CONFIRMADA' && (
                                                    <span className={`inline-flex items-center text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full ${temPresenca ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                                                        {temPresenca ? 'Presença Confirmada' : 'Aguardando Presença'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 w-full md:w-auto">
                                            {podeGerarCertificado && (
                                                <Button
                                                    onClick={() => handleGerarCertificado(insc.id)}
                                                    disabled={generatingId === insc.id}
                                                    className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                                                >
                                                    {generatingId === insc.id ? (
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <Award className="mr-2 h-4 w-4" />
                                                    )}
                                                    Gerar Certificado
                                                </Button>
                                            )}

                                            {!podeGerarCertificado && !insc.certificado && insc.status === 'CONFIRMADA' && insc.certificacao?.motivo && (
                                                <div className="flex flex-col items-center md:items-end justify-center">
                                                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                                        {insc.certificacao.motivo}
                                                    </span>
                                                </div>
                                            )}

                                            {insc.certificado && (
                                                <Button asChild className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 shadow-sm">
                                                    <Link href={`/certificados/${insc.certificado.codigoValidacao}`}>
                                                        <Award className="mr-2 h-4 w-4" /> Ver Certificado
                                                    </Link>
                                                </Button>
                                            )}

                                            <Button variant="outline" asChild className="flex-1 md:flex-none">
                                                <Link href={insc.status === 'CONFIRMADA' ? `/inscricoes/${insc.id}` : '#'}>
                                                    {insc.status === 'CONFIRMADA' ? 'Detalhes' : 'Pendente'}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
            {!loading && preservados.length > 0 && <section className="mt-8 space-y-4" aria-label="Certificados preservados"><h2 className="text-xl font-bold">Certificados preservados</h2><p className="text-sm text-slate-500">Seus certificados continuam disponíveis mesmo após a exclusão dos eventos.</p>{preservados.map(certificado => <Card key={certificado.id}><CardContent className="flex flex-wrap items-center justify-between gap-4 p-6"><div><h3 className="font-semibold">{certificado.nomeEvento}</h3><p className="text-sm text-slate-500">{certificado.cargaHorariaTotal}h · Evento excluído</p></div><Button asChild><Link href={`/certificados/${certificado.codigoValidacao}`}><Award size={16} className="mr-2" />Ver certificado</Link></Button></CardContent></Card>)}</section>}
        </div>
    )
}
