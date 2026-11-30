import { useEffect } from 'react'

export function useKeyboardNavigation({
  onNext,
  onPrev,
  onFirst,
  onLast,
  enabled = true,
}) {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (e) => {
      // Don't interfere with typing in inputs
      if (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT' ||
        e.target.isContentEditable
      ) {
        return
      }

      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault()
          onNext?.()
          break
        case 'ArrowLeft':
          e.preventDefault()
          onPrev?.()
          break
        case 'Home':
          e.preventDefault()
          onFirst?.()
          break
        case 'End':
          e.preventDefault()
          onLast?.()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, onNext, onPrev, onFirst, onLast])
}