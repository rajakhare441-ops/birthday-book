const PageEdges = ({ pageCount }) => {
  // Create multiple layered page edges for depth effect
  const edgeCount = Math.min(pageCount, 20)

  return (
    <div className="absolute left-0 top-0 bottom-0 w-2 pointer-events-none" aria-hidden="true">
      {Array.from({ length: edgeCount }, (_, i) => (
        <div
          key={i}
          className="absolute left-0 top-0 bottom-0"
          style={{
            width: `${1.5 + i * 0.08}px`,
            transform: `translateX(${-i * 0.4}px)`,
            opacity: 1 - i * 0.03,
            zIndex: -i,
            background: `
              repeating-linear-gradient(
                180deg,
                #E8DDD4 0px,
                #E8DDD4 1px,
                #DCCCC0 1px,
                #DCCCC0 2px,
                #E8DDD4 2px,
                #E8DDD4 4px
              )
            `,
            borderRadius: '0 1px 1px 0',
            boxShadow: 'inset 1px 0 3px rgba(0,0,0,0.1)',
            filter: `blur(${i * 0.05}px)`,
          }}
        />
      ))}
    </div>
  )
}

export default PageEdges