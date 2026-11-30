const Spine = ({ pageCount, title = 'Our Memories' }) => (
  <div className="spine" aria-hidden="true">
    <span className="spine-text">{title}</span>
    {/* Subtle page count indicator on spine */}
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[8px] text-vintage-gold/30 tracking-widest uppercase">
      {pageCount} pages
    </div>
  </div>
)

export default Spine