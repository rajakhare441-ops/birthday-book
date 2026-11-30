const Page = ({ page, index, isEditMode, onEditClick }) => {
  const isLeft = page.isLeft

  if (page.type === 'cover' || page.type === 'back-cover') {
    return null // Handled by Book component
  }

  if (page.type === 'inside-cover') {
    return (
      <div className={`page ${isLeft ? 'page-left' : 'page-right'}`} data-page-index={index}>
        <div className="page-content">
          <div className="corner-decoration corner-tl"></div>
          <div className="corner-decoration corner-tr"></div>
          <div className="corner-decoration corner-bl"></div>
          <div className="corner-decoration corner-br"></div>
          <div className="caption-area" style={{ height: '100%', justifyContent: 'center' }}>
            <div className="caption-text" style={{ maxWidth: '90%', fontSize: '1.5rem', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
              {page.caption || ''}
            </div>
          </div>
          <div className={`page-number ${isLeft ? '' : 'right'}`}>{index}</div>
        </div>
      </div>
    )
  }

  // Memory page
  return (
    <div className={`page ${isLeft ? 'page-left' : 'page-right'}`} data-page-index={index}>
      <div className="page-content">
        <div className="corner-decoration corner-tl"></div>
        <div className="corner-decoration corner-tr"></div>
        <div className="corner-decoration corner-bl"></div>
        <div className="corner-decoration corner-br"></div>

        <div className="photo-frame" data-page-index={index}>
          {page.photo ? (
            <img src={page.photo} alt={`Memory ${index}`} loading="lazy" />
          ) : (
            <div className="photo-placeholder" data-prompt={page.prompt || ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <span>Add Photo</span>
              {page.prompt && (
                <small className="block mt-2 text-xs opacity-50 font-serif">{page.prompt}</small>
              )}
            </div>
          )}
        </div>

        <div className="caption-area">
          <div className={`caption-text ${!page.caption ? 'empty' : ''}`} data-page-index={index}>
            {page.caption || ''}
          </div>
        </div>

        <div className={`page-number ${isLeft ? '' : 'right'}`}>{index}</div>

        {isEditMode && (
          <button
            className="edit-indicator"
            data-page-index={index}
            onClick={() => onEditClick?.(index)}
            aria-label={`Edit page ${index}`}
            title="Edit this page"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

export default Page