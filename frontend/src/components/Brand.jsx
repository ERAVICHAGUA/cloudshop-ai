export default function Brand({ href = "/" }) {
  return (
    <a className="voltrenia-brand" href={href} aria-label="Voltrenia Tech, inicio">
      <span className="voltrenia-wordmark" aria-hidden="true">
        <img src="/voltrenia-wordmark.jpg" width="2172" height="724" alt="" />
      </span>
      <span className="voltrenia-brand-tech" aria-hidden="true">TECH</span>
    </a>
  );
}
