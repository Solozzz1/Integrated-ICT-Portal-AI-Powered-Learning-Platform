import type { Metadata } from "next"
import Script from "next/script"

export const metadata: Metadata = {
    title: "ICT News & Updates",
    description: "Latest technology, education, policy, innovation, and events news in Zimbabwe.",
    openGraph: {
        title: "ICT News & Updates",
        description: "Latest technology, education, policy, innovation, and events news in Zimbabwe.",
    },
}

async function fetchNewsPage(): Promise<any[]> {
    const base = process.env.NEXT_PUBLIC_BASE_URL || ''
    try {
        const res = await fetch(`${base}/api/news`, { cache: 'no-store' })
        if (!res.ok) return []
        const data = await res.json()
        return data.news || []
    } catch { return [] }
}

export default async function NewsLayout({ children }: { children: React.ReactNode }) {
    // SSR: include JSON-LD of current list (first page as approximation)
    const items = await fetchNewsPage()
    const list = items.slice(0, 12).map((n: any) => ({
        '@type': 'NewsArticle',
        headline: n.title,
        datePublished: n.createdAt,
        dateModified: n.updatedAt || n.createdAt,
        mainEntityOfPage: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/news/${n.slug || n.id}`,
    }))
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'ICT News & Updates',
        description: 'Latest technology, education, policy, innovation, and events news in Zimbabwe.',
        hasPart: list,
    }
    return (
        <>
            <Script id="news-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            {children}
        </>
    )
}


