export const STORAGE_KEY = 'vintage-book-gift-pages'

const MEMORY_PROMPTS = [
  "Our first date...",
  "The moment I knew...",
  "That laugh that makes my day...",
  "Our song playing in the background...",
  "A quiet morning together...",
  "The adventure we'll never forget...",
  "Your hand in mine...",
  "The way you look at me...",
  "Late night conversations...",
  "Our inside jokes...",
  "That trip to...",
  "Celebrating your birthday...",
  "Celebrating my birthday...",
  "Our anniversary...",
  "A random Tuesday made special...",
  "The first 'I love you'...",
  "Cooking together (and the mess)...",
  "Watching the sunset...",
  "Dancing in the kitchen...",
  "The photo that didn't make it to Instagram...",
  "Your favorite place...",
  "My favorite place with you...",
  "That concert/show we saw...",
  "Trying something new together...",
  "The best surprise you gave me...",
  "Our lazy Sunday routine...",
  "A letter/note you wrote me...",
  "The day we met...",
  "Our first trip together...",
  "Moving in together...",
  "Adopting our pet...",
  "Holiday traditions...",
  "The view from our window...",
  "Morning coffee together...",
  "Your ridiculous laugh...",
  "The way you say my name...",
  "Supporting each other through...",
  "That inside joke about...",
  "Our dream vacation...",
  "The book/movie we both love...",
  "Stargazing together...",
  "Building something together...",
  "Your thoughtful gift...",
  "The time we got lost...",
  "Learning from each other...",
  "That perfect photo...",
  "Our future plans...",
  "Growing together...",
  "The little things that mean everything...",
  "A memory just for us...",
  "Another memory just for us...",
  "Yet another beautiful moment...",
  "One more to cherish...",
  "And another...",
  "Keep filling these pages...",
  "With our story...",
  "Page by page...",
  "Memory by memory...",
  "Forever and always...",
  "To many more chapters...",
  "Happy Birthday, my love ❤️",
]

export function generateInitialPages(count = 100) {
  const pages = []

  // Cover page (page 0 - right side, first page you see)
  pages.push({
    id: 'cover',
    type: 'cover',
    isLeft: false,
    title: 'Our Memories',
    subtitle: 'A Vintage Keepsake',
    date: new Date().getFullYear().toString(),
  })

  // Inside cover left (page 1)
  pages.push({
    id: 'inside-cover-left',
    type: 'inside-cover',
    isLeft: true,
    photo: null,
    caption: 'For the love of my life.\n\nEvery page holds a piece of my heart.\n\nHappy Birthday, my darling.\n\nWith all my love,\nForever yours 🤍',
  })

  // Generate memory pages (pages 2 to count-1)
  for (let i = 2; i < count; i++) {
    const promptIndex = (i - 2) % MEMORY_PROMPTS.length
    pages.push({
      id: `page-${i}`,
      type: 'memory',
      isLeft: i % 2 === 0,
      photo: null,
      caption: '',
      prompt: MEMORY_PROMPTS[promptIndex],
    })
  }

  // Back inside cover (second to last)
  pages.push({
    id: 'inside-cover-right',
    type: 'inside-cover',
    isLeft: count % 2 === 0,
    photo: null,
    caption: 'And the story continues...\n\nThank you for being my favorite chapter.\n\nHere\'s to a lifetime of pages\nwe have yet to write together.\n\nI love you more than words can say.\n\n❤️',
  })

  // Back cover
  pages.push({
    id: 'back-cover',
    type: 'back-cover',
    isLeft: (count + 1) % 2 === 0,
  })

  return pages
}

export function exportBookData(pages) {
  const data = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    pages: pages.map(p => ({
      ...p,
      // Convert blob URLs to base64 for portability
      photo: p.photo?.startsWith('blob:') ? null : p.photo,
    })),
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `our-memories-book-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importBookData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        if (!data.pages || !Array.isArray(data.pages)) {
          throw new Error('Invalid book file format')
        }
        // Validate and sanitize pages
        const validPages = data.pages.map((p, i) => ({
          id: p.id || `imported-${i}-${Date.now()}`,
          type: p.type || 'memory',
          isLeft: p.isLeft ?? (i % 2 === 0),
          photo: p.photo || null,
          caption: p.caption || '',
          prompt: p.prompt || '',
          title: p.title || '',
          subtitle: p.subtitle || '',
          date: p.date || '',
        }))
        resolve(validPages)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function createEmptyPage(isLeft = true) {
  return {
    id: `page-${Date.now()}`,
    type: 'memory',
    isLeft,
    photo: null,
    caption: '',
    prompt: MEMORY_PROMPTS[Math.floor(Math.random() * MEMORY_PROMPTS.length)],
  }
}