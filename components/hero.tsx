"use client"

import { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type HeroCTA = {
    label: string
    onClick?: () => void
    href?: string
    variant?: "gradient" | "primaryOutline" | "secondary" | "default"
}

interface HeroProps {
    title: ReactNode
    subtitle?: ReactNode
    ctas?: HeroCTA[]
    className?: string
    children?: ReactNode
}

export default function Hero({ title, subtitle, ctas = [], className, children }: HeroProps) {
    return (
        <section className={cn("ui-gradient-primary text-white", className)}>
            <div className="ui-container py-12 md:py-16">
                <div className="max-w-3xl">
                    <h1 className="text-3xl md:text-5xl font-bold leading-tight">{title}</h1>
                    {subtitle && (
                        <p className="mt-3 md:mt-4 text-white/90 text-base md:text-lg">{subtitle}</p>
                    )}
                    {ctas.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-3">
                            {ctas.map((cta, idx) => {
                                const Variant: any = cta.variant || "gradient"
                                if (cta.href) {
                                    return (
                                        <a key={idx} href={cta.href}>
                                            <Button size="xl" variant={Variant}>
                                                {cta.label}
                                            </Button>
                                        </a>
                                    )
                                }
                                return (
                                    <Button key={idx} size="xl" variant={Variant} onClick={cta.onClick}>
                                        {cta.label}
                                    </Button>
                                )
                            })}
                        </div>
                    )}
                    {children && <div className="mt-6">{children}</div>}
                </div>
            </div>
        </section>
    )
}


