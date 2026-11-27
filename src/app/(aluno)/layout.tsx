'use client'

import { Toaster } from 'sonner'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ALUNO_CONFIG } from '@/lib/aluno-config'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

const navigationLinks = [
    { href: '/eventos', label: 'Eventos' },
    { href: '/minhas-inscricoes', label: 'Minhas Inscrições' },
    { href: '/meus-certificados', label: 'Certificados' },
]

export default function AlunoLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const pathname = usePathname()
    const [isChecking, setIsChecking] = useState(true)

    useEffect(() => {
        const id = ALUNO_CONFIG.getAlunoId()
        if (!id) {
            router.push('/login')
        } else {
            setIsChecking(false)
        }
    }, [router])

    if (isChecking) return null

    return (
        <div className="min-h-screen flex flex-col">
            <header className="border-b bg-white">
                <div className="container mx-auto grid grid-cols-[1fr_auto] items-center px-4 md:grid-cols-[auto_1fr_auto] md:gap-8">
                    <Link href="/eventos" className="col-start-1 row-start-1 flex h-16 w-fit items-center text-xl font-bold text-primary">
                        Eventos UNIFAZAG
                    </Link>
                    <nav aria-label="Área do aluno" className="col-span-2 row-start-2 grid grid-cols-3 gap-1 border-t py-1 text-sm font-medium md:col-span-1 md:col-start-2 md:row-start-1 md:flex md:gap-6 md:border-0 md:py-0">
                        {navigationLinks.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={pathname === href ? 'page' : undefined}
                                className="flex min-h-11 items-center justify-center rounded-md px-2 text-center transition-colors hover:text-primary aria-[current=page]:bg-slate-100 aria-[current=page]:text-primary md:px-0 md:aria-[current=page]:bg-transparent"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                    <div className="col-start-2 row-start-1 md:col-start-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-slate-500 hover:text-red-600"
                            onClick={() => ALUNO_CONFIG.logout()}
                        >
                            <LogOut size={16} className="mr-2" /> Sair
                        </Button>
                    </div>
                </div>
            </header>

            <main className="flex-1 bg-slate-50/50">
                {children}
            </main>

            <footer className="border-t py-6 text-center text-sm text-muted-foreground bg-white">
                © {new Date().getFullYear()} Eventos UNIFAZAG
            </footer>
            <Toaster richColors />
        </div>
    )
}
