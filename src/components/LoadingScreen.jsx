const LoadingScreen = () => {
  return (
    <div className="loading-overlay" role="status" aria-label="Loading your vintage book">
      <div className="loading-spinner" aria-hidden="true"></div>
      <p className="loading-text">Preparing your keepsake...</p>
    </div>
  )
}

export default LoadingScreen