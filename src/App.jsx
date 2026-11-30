import { useState, useEffect, useRef, useCallback } from 'react'
import PageFlip from 'react-pageflip'
import 'react-pageflip/dist/react-pageflip.css'
import Book from './components/Book'
import AdminPanel from './components/AdminPanel'
import Toast from './components/Toast'
import NavHints from './components/NavHints'
import LoadingScreen from './components/LoadingScreen'
import { generateInitialPages, STORAGE_KEY, exportBookData, importBookData } from './utils/bookData'
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation'

function App() {
  const [pages, setPages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (e) {
      console.warn('Failed to load saved book data:', e)
    }
    return generateInitialPages(100)
  })
  const [currentPage, setCurrentPage] = useState(0)
  const [isEditMode, setIsEditMode] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [showNavHints, setShowNavHints] = useState(true)
  const pageFlipRef = useRef(null)

  // Persist pages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pages))
    } catch (e) {
      console.warn('Failed to save book data:', e)
      showToast('Unable to save changes. Storage may be full.', 'error')
    }
  }, [pages])

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  // Hide nav hints after first interaction
  useEffect(() => {
    const hideHints = () => setShowNavHints(false)
    window.addEventListener('click', hideHints, { once: true })
    window.addEventListener('keydown', hideHints, { once: true })
    return () => {
      window.removeEventListener('click', hideHints)
      window.removeEventListener('keydown', hideHints)
    }
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const updatePage = useCallback((pageIndex, updates) => {
    setPages(prev => {
      const newPages = [...prev]
      newPages[pageIndex] = { ...newPages[pageIndex], ...updates }
      return newPages
    })
    showToast('Page updated ✨')
  }, [showToast])

  const addPage = useCallback((afterIndex = -1) => {
    const newPage = {
      id: Date.now(),
      photo: null,
      caption: '',
      isLeft: (afterIndex + 1) % 2 === 0,
    }
    setPages(prev => {
      const insertAt = afterIndex === -1 ? prev.length : afterIndex + 1
      return [...prev.slice(0, insertAt), newPage, ...prev.slice(insertAt)]
    })
    showToast('New page added 📄')
  }, [showToast])

  const removePage = useCallback((pageIndex) => {
    if (pages.length <= 2) {
      showToast('Book must have at least 2 pages', 'error')
      return
    }
    setPages(prev => prev.filter((_, i) => i !== pageIndex))
    showToast('Page removed 🗑️')
  }, [pages.length, showToast])

  const handleExport = useCallback(() => {
    exportBookData(pages)
    showToast('Book exported! 💾')
  }, [pages, showToast])

  const handleImport = useCallback((file) => {
    importBookData(file)
      .then(importedPages => {
        setPages(importedPages)
        showToast('Book imported successfully! 📖')
      })
      .catch(err => {
        showToast('Failed to import: ' + err.message, 'error')
      })
  }, [showToast])

  const goToPage = useCallback((pageIndex) => {
    if (pageFlipRef.current && pageIndex >= 0 && pageIndex < pages.length) {
      pageFlipRef.current.flip(pageIndex)
    }
  }, [pages.length])

  // Keyboard navigation for page flipping
  useKeyboardNavigation({
    onNext: () => goToPage(currentPage + 1),
    onPrev: () => goToPage(currentPage - 1),
    onFirst: () => goToPage(0),
    onLast: () => goToPage(pages.length - 1),
    enabled: !isEditMode && !adminOpen,
  })

  if (!isLoaded) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Book View */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="book-container" role="region" aria-label="Vintage memory book">
          <Book
            ref={pageFlipRef}
            pages={pages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            isEditMode={isEditMode}
            onEditPage={(index) => {
              setAdminOpen(true)
              // The AdminPanel will handle selecting the right page
            }}
            onFlip={({ pageIndex }) => setCurrentPage(pageIndex)}
          />
        </div>
      </main>

      {/* Page indicator */}
      <div className="px-4 py-3 text-center">
        <span className="font-display text-vintage-gold/70 text-sm tracking-widest uppercase">
          Page {currentPage + 1} of {pages.length}
        </span>
      </div>

      {/* Admin Toggle */}
      <button
        className="admin-toggle"
        onClick={() => { setIsEditMode(!isEditMode); setAdminOpen(false); }}
        aria-label={isEditMode ? 'Exit edit mode' : 'Enter edit mode'}
        aria-pressed={isEditMode}
        title={isEditMode ? 'Exit Edit Mode' : 'Edit Book'}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {isEditMode ? (
            <>
              <path d="M9 12l2 2 4-4" />
              <path d="M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 0 1-4.255-.949L3 20l4.144-4.144A12.062 12.062 0 0 1 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </>
          ) : (
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          )}
        </svg>
      </button>

      {/* Admin Panel */}
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        pages={pages}
        currentPage={currentPage}
        onUpdatePage={updatePage}
        onAddPage={addPage}
        onRemovePage={removePage}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Navigation Hints */}
      <NavHints visible={showNavHints && !isEditMode && !adminOpen} />
    </div>
  )
}

export default App