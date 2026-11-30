const NavHints = ({ visible }) => {
  if (!visible) return null

  return (
    <div className="nav-hint visible" aria-hidden="true">
      <div className="nav-hint-item">
        <kbd className="font-mono px-2 py-0.5 rounded text-[10px] bg-vintage-off-black border border-vintage-gold/30 mr-2">←</kbd>
        <span>Previous page</span>
      </div>
      <div className="nav-hint-item">
        <kbd className="font-mono px-2 py-0.5 rounded text-[10px] bg-vintage-off-black border border-vintage-gold/30 mr-2">→</kbd>
        <span>Next page</span>
      </div>
      <div className="nav-hint-item">
        <kbd className="font-mono px-2 py-0.5 rounded text-[10px] bg-vintage-off-black border border-vintage-gold/30 mr-2">Home</kbd>
        <span>First page</span>
      </div>
      <div className="nav-hint-item">
        <kbd className="font-mono px-2 py-0.5 rounded text-[10px] bg-vintage-off-black border border-vintage-gold/30 mr-2">End</kbd>
        <span>Last page</span>
      </div>
      <div className="nav-hint-item">
        <span>Click page edges to flip</span>
      </div>
      <div className="nav-hint-item">
        <span>💡 Click the ✏️ button to edit</span>
      </div>
    </div>
  )
}

export default NavHints