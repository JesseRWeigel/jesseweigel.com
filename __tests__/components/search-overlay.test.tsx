import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SearchOverlay } from '@/components/search-overlay'
import type { Transmission } from '@/lib/types'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const transmission: Transmission = {
  slug: 'example-talk',
  title: 'Example talk',
  description: 'A recorded talk',
  date: '2026-12-31',
  type: 'talk',
  venue: 'Conference',
  links: { watch: 'https://example.com/talk' },
  content: '',
}

describe('Search external navigation', () => {
  afterEach(() => vi.restoreAllMocks())
  for (const method of ['click', 'keyboard']) {
    it(`isolates the external result tab opened by ${method}`, () => {
      const open = vi.spyOn(window, 'open').mockReturnValue(null)
      render(<SearchOverlay projects={[]} transmissions={[transmission]} posts={[]} />)
      fireEvent.keyDown(window, { key: '/' })
      const input = screen.getByPlaceholderText('Search projects, talks, posts...')
      fireEvent.change(input, { target: { value: 'Example talk' } })
      if (method === 'click') fireEvent.click(screen.getByRole('button', { name: /Example talk/ }))
      else fireEvent.keyDown(input, { key: 'Enter' })
      expect(open).toHaveBeenCalledExactlyOnceWith('https://example.com/talk', '_blank', 'noopener,noreferrer')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  }
})
