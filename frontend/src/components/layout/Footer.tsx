import './Footer.scss'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__text">© {year} Resume Generator</p>
      </div>
    </footer>
  )
}
