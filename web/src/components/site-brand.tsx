import brandLogo from '../assets/branding/logo.webp'

/** Shared branding for the detector and documentation headers. */
export function SiteBrand() {
  return (
    <>
      <img src={brandLogo} alt="" width={32} height={32} className="fp-brand-mark" />
      <span className="fp-brand-text">
        <span className="fp-brand-title">SandroneMoe</span>
        <span className="fp-brand-byline">Fork BY ikaleio/Dubias</span>
      </span>
    </>
  )
}
