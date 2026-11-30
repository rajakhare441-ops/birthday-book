import { useEffect, useState } from 'react'

const Toast = ({ message, type = 'success' }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    const timer = setTimeout(() => {
      setVisible(false)
    }, 3500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`toast ${type} ${visible ? 'show' : ''}`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        {type === 'success' && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-vintage-pink flex-shrink-0">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        )}
        {type === 'error' && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-vintage-dark-pink flex-shrink-0">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
        )}
        <span className="font-serif text-sm">{message}</span>
      </div>
    </div>
  )
}

export default Toast