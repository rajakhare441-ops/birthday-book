const Cover = ({ page, isLeft }) => {
  if (page.type === 'cover') {
    return (
      <div className="book-cover">
        <div className="cover-content">
          <h1 className="cover-title">{page.title || 'Our Memories'}</h1>
          <p className="cover-subtitle">{page.subtitle || 'A Vintage Keepsake'}</p>
          <div className="cover-divider"></div>
          <p className="cover-date">{page.date || new Date().getFullYear()}</p>
        </div>
        <div className="spine">
          <span className="spine-text">{page.title || 'Our Memories'}</span>
        </div>
        <div className="ribbon-bookmark"></div>
      </div>
    )
  }

  if (page.type === 'back-cover') {
    return (
      <div className="book-cover">
        <div className="spine">
          <span className="spine-text">Our Memories</span>
        </div>
      </div>
    )
  }

  return null
}

export default Cover