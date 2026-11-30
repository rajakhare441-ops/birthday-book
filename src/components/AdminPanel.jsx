import { useState, useRef, useEffect, useCallback } from 'react'

const AdminPanel = ({
  isOpen,
  onClose,
  pages,
  currentPage,
  onUpdatePage,
  onAddPage,
  onRemovePage,
  onExport,
  onImport,
}) => {
  const [selectedPageIndex, setSelectedPageIndex] = useState(currentPage)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [prompt, setPrompt] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const fileInputRef = useRef(null)
  const importInputRef = useRef(null)
  const panelRef = useRef(null)

  // Update form when selected page changes
  useEffect(() => {
    const page = pages[selectedPageIndex]
    if (page) {
      setPhotoPreview(page.photo || null)
      setPhotoFile(null)
      setCaption(page.caption || '')
      setPrompt(page.prompt || '')
    }
  }, [selectedPageIndex, pages])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const handlePhotoSelect = useCallback((file) => {
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be less than 10MB.')
      return
    }

    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setPhotoPreview(e.target.result)
    reader.readAsDataURL(file)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const file = e.dataTransfer.files[0]
    if (file) handlePhotoSelect(file)
  }, [handlePhotoSelect])

  const removePhoto = useCallback(() => {
    setPhotoPreview(null)
    setPhotoFile(null)
  }, [])

  const saveChanges = useCallback(() => {
    const updates = {}

    if (photoFile) {
      updates.photo = photoPreview
    } else if (photoPreview === null && pages[selectedPageIndex]?.photo) {
      // Photo was removed
      updates.photo = null
    }

    if (caption !== pages[selectedPageIndex]?.caption) {
      updates.caption = caption
    }

    if (prompt !== pages[selectedPageIndex]?.prompt) {
      updates.prompt = prompt
    }

    if (Object.keys(updates).length > 0) {
      onUpdatePage(selectedPageIndex, updates)
    }

    onClose()
  }, [photoFile, photoPreview, caption, prompt, selectedPageIndex, pages, onUpdatePage, onClose])

  const handleAddPage = useCallback(() => {
    onAddPage(selectedPageIndex)
    setSelectedPageIndex(selectedPageIndex + 1)
  }, [selectedPageIndex, onAddPage])

  const handleRemovePage = useCallback(() => {
    if (pages.length <= 2) return
    if (window.confirm('Are you sure you want to remove this page?')) {
      onRemovePage(selectedPageIndex)
      onClose()
    }
  }, [pages.length, selectedPageIndex, onRemovePage, onClose])

  const handleExport = useCallback(() => {
    onExport()
    onClose()
  }, [onExport, onClose])

  const triggerImport = useCallback(() => {
    importInputRef.current?.click()
  }, [])

  const handleImportFile = useCallback((e) => {
    const file = e.target.files[0]
    if (file) {
      onImport(file)
      onClose()
    }
    e.target.value = ''
  }, [onImport, onClose])

  // Don't render if not open
  if (!isOpen) return null

  const page = pages[selectedPageIndex]
  const isSpecialPage = page?.type === 'cover' || page?.type === 'back-cover' || page?.type === 'inside-cover'
  const editablePageCount = pages.filter(p => p.type === 'memory').length

  return (
    <>
      <div className="admin-panel open" role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <div className="admin-panel-content" ref={panelRef}>
          <div className="admin-header">
            <h2 id="admin-title" className="admin-title">
              {isSpecialPage ? 'Page Settings' : 'Edit Page'}
            </h2>
            <button className="admin-close" onClick={onClose} aria-label="Close editor">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div className="admin-body">
            {/* Page Selector */}
            <div className="admin-section">
              <label className="admin-section-title">Select Page</label>
              <div className="page-selector">
                <select
                  value={selectedPageIndex}
                  onChange={(e) => setSelectedPageIndex(Number(e.target.value))}
                  aria-label="Select page to edit"
                >
                  {pages.map((p, i) => {
                    let label = `Page ${i + 1}`
                    if (p.type === 'cover') label = '📖 Cover'
                    else if (p.type === 'inside-cover') label = `📄 Inside Cover ${i === 1 ? '(Front)' : '(Back)'}`
                    else if (p.type === 'back-cover') label = '📕 Back Cover'
                    else if (p.caption) label = `📄 Page ${i + 1}: ${p.caption.slice(0, 30)}${p.caption.length > 30 ? '...' : ''}`
                    else label = `📄 Page ${i + 1} (empty)`
                    return <option key={p.id} value={i}>{label}</option>
                  })}
                </select>
              </div>
            </div>

            {/* Photo Upload */}
            {!isSpecialPage && (
              <div className="admin-section">
                <label className="admin-section-title">Photo</label>
                <div
                  className={`photo-upload-area ${isDragOver ? 'drag-over' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => handlePhotoSelect(e.target.files[0])}
                    aria-label="Upload photo"
                  />
                  <label className="photo-upload-label" htmlFor={fileInputRef.current?.id}>
                    <span>Click or Drag & Drop</span>
                    <p className="text-sm">PNG, JPG, WebP up to 10MB</p>
                  </label>
                </div>

                {photoPreview && (
                  <div className="photo-preview">
                    <img src={photoPreview} alt="Preview" />
                    <button
                      type="button"
                      className="photo-preview-remove"
                      onClick={removePhoto}
                      aria-label="Remove photo"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Caption */}
            <div className="admin-section">
              <label className="admin-section-title">
                {isSpecialPage ? 'Content' : 'Caption / Description'}
              </label>
              <textarea
                className="caption-input"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={isSpecialPage ? 'Write your message...' : 'Describe this memory...'}
                rows={isSpecialPage ? 8 : 5}
                aria-label={isSpecialPage ? 'Page content' : 'Photo caption'}
              />
              {!isSpecialPage && prompt && (
                <p className="text-xs text-vintage-dark-pink/70 font-serif italic mt-1">
                  Prompt: "{prompt}"
                </p>
              )}
              {!isSpecialPage && (
                <label className="block mt-3">
                  <span className="admin-section-title text-sm">Memory Prompt (shown when empty)</span>
                  <textarea
                    className="caption-input mt-2"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Our first date at..."
                    rows={2}
                    aria-label="Memory prompt"
                  />
                </label>
              )}
            </div>

            {/* Page Info */}
            <div className="admin-section">
              <p className="text-sm text-vintage-dark-pink/70 font-serif">
                {isSpecialPage
                  ? `Special page (${page?.type?.replace('-', ' ')}) — ${editablePageCount} memory pages in book`
                  : `Memory page ${selectedPageIndex + 1} of ${pages.length} • ${editablePageCount} editable pages`}
              </p>
            </div>

            {/* Actions */}
            <div className="admin-actions">
              {!isSpecialPage && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleAddPage}
                  >
                    Add Page After
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleRemovePage}
                    disabled={pages.length <= 2}
                  >
                    Remove Page
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={triggerImport}
              >
                Import Book
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleExport}
              >
                Export Book
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={saveChanges}
              >
                Save Changes
              </button>
            </div>

            {/* Hidden file inputs */}
            <input
              ref={importInputRef}
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </>
  )
}

export default AdminPanel