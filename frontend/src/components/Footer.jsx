function Footer() {
  return (
    <footer className="footer">
      <strong>CloudShop AI</strong>
      <span>© {new Date().getFullYear()} CloudShop AI.</span>
      <span>Construido con React, FastAPI y AWS.</span>
    </footer>
  );
}

export default Footer;
