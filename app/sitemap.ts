import type { MetadataRoute } from "next"

// Helper function to validate URLs
function validateUrl(url: string, fallback: string = "http://localhost:3000"): string {
  try {
    new URL(url)
    return url
  } catch (error) {
    console.warn(`Invalid URL provided: ${url}, falling back to ${fallback}`)
    return fallback
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = validateUrl(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000")
  // Attempt to include latest news slugs
  let newsEntries: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(`${baseUrl}/api/news`, { next: { revalidate: 60 } })
    if (res.ok) {
      const data = await res.json()
      const items: any[] = data.news || []
      newsEntries = items.slice(0, 50).map((n) => ({
        url: `${baseUrl}/news/${n.slug || n.id}`,
        lastModified: new Date(n.updatedAt || n.createdAt || Date.now()),
        changeFrequency: "weekly",
        priority: 0.6,
      }))
    }
  } catch { }

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/resources`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...newsEntries,
    {
      url: `${baseUrl}/forum`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/ai-assistant`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ]
}
