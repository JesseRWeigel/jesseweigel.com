import type { Metadata } from 'next'
import { SITE_URL } from './site'

interface PageMetadataOptions {
  path: string
  title: string
  description: string
  image?: { url: string; alt?: string }
  article?: { publishedTime?: string; authors?: string[]; tags?: string[] }
}

// The root layout describes the home page. Every other shareable page needs
// its own complete social metadata rather than inheriting that description.
export function pageMetadata({
  path,
  title,
  description,
  image = { url: '/opengraph-image' },
  article,
}: PageMetadataOptions): Metadata {
  const social = {
    title: `${title} | Jesse Weigel`,
    description,
    images: [image],
  }
  const openGraph = {
    ...social,
    url: `${SITE_URL}${path}`,
    siteName: 'Jesse Weigel | The Observatory',
  }

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: article
      ? { ...openGraph, type: 'article', ...article }
      : { ...openGraph, type: 'website' },
    twitter: {
      ...social,
      card: 'summary_large_image',
      creator: '@JesseRWeigel',
    },
  }
}
