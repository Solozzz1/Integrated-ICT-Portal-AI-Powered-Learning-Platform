import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

async function getArticle(idOrSlug: string) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/news/${idOrSlug}`, { cache: 'no-store' })
    if (!res.ok) return null
    const data = await res.json()
    return data.news
}

export default async function NewsArticlePage({ params }: { params: { id: string } }) {
    const article = await getArticle(params.id)
    if (!article) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center text-muted-foreground">Article not found</div>
        </div>
    )
    return (
        <div className="min-h-screen bg-background p-6">
            <Card className="max-w-3xl mx-auto">
                {/* JSON-LD Article structured data */}
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'Article',
                            headline: article.title,
                            datePublished: article.createdAt,
                            dateModified: article.updatedAt || article.createdAt,
                            author: article.authorId ? { '@type': 'Person', name: article.authorId } : undefined,
                            image: article.imageUrl || undefined,
                            articleSection: article.category,
                            mainEntityOfPage: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/news/${article.slug || article.id}`,
                            articleBody: (article.content || '').replace(/<[^>]+>/g, '').slice(0, 10000),
                        }),
                    }}
                />
                <img src={article.imageUrl || '/placeholder.jpg'} alt={article.title} className="w-full h-64 object-cover rounded-t" />
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{article.category}</Badge>
                        {article.featured && <Badge>Featured</Badge>}
                    </div>
                    <CardTitle className="text-2xl">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-muted-foreground mb-4 flex gap-4">
                        <span>{(article.authorId || 'Admin')}</span>
                        <span>{new Date(article.updatedAt || article.createdAt).toLocaleDateString()}</span>
                        <span>{Math.max(1, Math.ceil(((article.content || '').split(/\s+/).length) / 200))} min read</span>
                    </div>
                    <ArticleContent html={article.content} />
                </CardContent>
            </Card>
        </div>
    )
}

function sanitize(html: string): string {
    // Very basic sanitizer: remove script/style, on* handlers, javascript: urls
    let out = html.replace(/<\/(script|style)>/gi, '')
    out = out.replace(/<(script|style)[\s\S]*?>[\s\S]*?<\/(script|style)>/gi, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*"[^"]*"/g, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*'[^']*'/g, '')
    out = out.replace(/ on[A-Za-z]+\s*=\s*[^\s>]+/g, '')
    out = out.replace(/javascript:\s*/gi, '')
    return out
}

function ArticleContent({ html }: { html: string }) {
    const safe = sanitize(html || '')
    return <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: safe }} />
}

export async function generateMetadata({ params }: { params: { id: string } }) {
    const article = await getArticle(params.id)
    if (!article) return { title: 'News', description: 'News article' }
    return {
        title: article.seoTitle || article.title,
        description: article.seoDescription || article.content?.replace(/<[^>]+>/g, '').slice(0, 150),
        openGraph: {
            title: article.seoTitle || article.title,
            description: article.seoDescription || article.content?.replace(/<[^>]+>/g, '').slice(0, 150),
            images: article.imageUrl ? [article.imageUrl] : undefined,
        },
    }
}


