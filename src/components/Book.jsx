import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react'
import PageFlip from 'react-pageflip'
import 'react-pageflip/dist/react-pageflip.css'
import Page from './Page'
import Cover from './Cover'
import Spine from './Spine'
import PageEdges from './PageEdges'
import RibbonBookmark from './RibbonBookmark'

const Book = forwardRef(({
  pages,
  currentPage,
  onPageChange,
  isEditMode,
  onEditPage,
  onFlip,
}, ref) => {
  const pageFlipRef = useRef(null)
  const bookElementRef = useRef(null)
  const lastPageCount = useRef(pages.length)

  useImperativeHandle(ref, () => ({
    flip: (pageIndex) => {
      if (pageFlipRef.current) {
        pageFlipRef.current.flip(pageIndex)
      }
    },
    turnToPage: (pageIndex) => {
      if (pageFlipRef.current) {
        pageFlipRef.current.turnToPage(pageIndex)
      }
    },
    getCurrentPage: () => currentPage,
    getPageCount: () => pages.length,
  }), [currentPage, pages.length])

  // Handle page count changes
  useEffect(() => {
    if (pages.length !== lastPageCount.current && pageFlipRef.current) {
      // Force update by re-rendering with new pages
      lastPageCount.current = pages.length
      pageFlipRef.current.updateFromHTML(bookElementRef.current)
    }
  }, [pages.length])

  // Handle external page change requests
  useEffect(() => {
    if (pageFlipRef.current && currentPage >= 0 && currentPage < pages.length) {
      const current = pageFlipRef.current.getCurrentPageIndex()
      if (current !== currentPage) {
        pageFlipRef.current.turnToPage(currentPage)
      }
    }
  }, [currentPage, pages.length])

  const handleFlip = useEffect(() => {
    if (!pageFlipRef.current) return

    const handler = (e) => {
      const pageIndex = e.data
      if (pageIndex !== undefined && pageIndex !== currentPage) {
        onPageChange(pageIndex)
        onFlip?.({ pageIndex })
      }
    }

    pageFlipRef.current.on('flip', handler)
    return () => {
      pageFlipRef.current.off('flip', handler)
    }
  }, [currentPage, onPageChange, onFlip])

  // Build HTML pages for PageFlip
  const buildPages = () => {
    const pageElements = []

    pages.forEach((page, index) => {
      const pageDiv = document.createElement('div')
      pageDiv.className = 'page'
      pageDiv.setAttribute('data-page-index', index)

      // Create the actual page content based on type
      if (page.type === 'cover') {
        pageDiv.innerHTML = `
          <div class="book-cover">
            <div class="cover-content">
              <h1 class="cover-title">${page.title || 'Our Memories'}</h1>
              <p class="cover-subtitle">${page.subtitle || 'A Vintage Keepsake'}</p>
              <div class="cover-divider"></div>
              <p class="cover-date">${page.date || new Date().getFullYear()}</p>
            </div>
            <div class="spine">
              <span class="spine-text">${page.title || 'Our Memories'}</span>
            </div>
            <div class="ribbon-bookmark"></div>
          </div>
        `
      } else if (page.type === 'back-cover') {
        pageDiv.innerHTML = `
          <div class="book-cover">
            <div class="spine">
              <span class="spine-text">${pages[0]?.title || 'Our Memories'}</span>
            </div>
          </div>
        `
      } else if (page.type === 'inside-cover') {
        pageDiv.className += page.isLeft ? ' page-left' : ' page-right'
        pageDiv.innerHTML = `
          <div class="page-content">
            <div class="corner-decoration corner-tl"></div>
            <div class="corner-decoration corner-tr"></div>
            <div class="corner-decoration corner-bl"></div>
            <div class="corner-decoration corner-br"></div>
            <div class="caption-area" style="height: 100%; justify-content: center;">
              <div class="caption-text" style="max-width: 90%; font-size: 1.5rem; line-height: 1.8; white-space: pre-line;">${page.caption || ''}</div>
            </div>
            <div class="page-number ${page.isLeft ? '' : 'right'}">${index}</div>
          </div>
        `
      } else {
        // Memory page
        pageDiv.className += page.isLeft ? ' page-left' : ' page-right'
        const photoSrc = page.photo
        pageDiv.innerHTML = `
          <div class="page-content">
            <div class="corner-decoration corner-tl"></div>
            <div class="corner-decoration corner-tr"></div>
            <div class="corner-decoration corner-bl"></div>
            <div class="corner-decoration corner-br"></div>
            <div class="photo-frame" data-page-index="${index}">
              ${photoSrc ? `
                <img src="${photoSrc}" alt="Memory photo" loading="lazy" />
              ` : `
                <div class="photo-placeholder" data-prompt="${(page.prompt || '').replace(/"/g, '"')}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                  <span>Add Photo</span>
                  ${page.prompt ? `<small class="block mt-2 text-xs opacity-50 font-serif">${page.prompt}</small>` : ''}
                </div>
              `}
            </div>
            <div class="caption-area">
              <div class="caption-text ${!page.caption ? 'empty' : ''}" data-page-index="${index}">${page.caption || ''}</div>
            </div>
            <div class="page-number ${page.isLeft ? '' : 'right'}">${index}</div>
            ${isEditMode ? `
              <button class="edit-indicator" data-page-index="${index}" aria-label="Edit page ${index}" title="Edit this page">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
            ` : ''}
          </div>
        `
      }

      pageElements.push(pageDiv)
    })

    return pageElements
  }

  // We need to render the pages into a container for PageFlip to pick up
  useEffect(() => {
    if (!bookElementRef.current || !pageFlipRef.current) return

    const pageElements = buildPages()
    bookElementRef.current.innerHTML = ''
    pageElements.forEach(el => bookElementRef.current.appendChild(el))

    // Reinitialize PageFlip with new pages
    pageFlipRef.current.updateFromHTML(bookElementRef.current)
  }, [pages, isEditMode])

  return (
    <div
      ref={bookElementRef}
      className="react-pageflip"
      style={{
        width: 'var(--page-width)',
        height: 'var(--page-height)',
        position: 'relative',
      }}
    >
      <PageFlip
        ref={pageFlipRef}
        width={parseInt(getComputedStyle(document.documentElement).getPropertyValue('--page-width')) || 480}
        height={parseInt(getComputedStyle(document.documentElement).getPropertyValue('--page-height')) || 640}
        minWidth={320}
        maxWidth={600}
        minHeight={400}
        maxHeight={800}
        drawShadow={true}
        flippingTime={1200}
        autoSize={false}
        showCover={true}
        mobileScrollSupport={true}
        clickEventForward={true}
        usePortrait={true}
        startPage={0}
      >
        {/* Pages are dynamically added via updateFromHTML */}
      </PageFlip>

      {/* Decorative elements that stay fixed */}
      <PageEdges pageCount={pages.length} />
      <RibbonBookmark />
    </div>
  )
})

Book.displayName = 'Book'

export default Book