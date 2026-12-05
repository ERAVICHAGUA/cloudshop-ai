function Footer() {
  return (
    <footer className="footer">
      <strong>CloudShop AI</strong>
      <div className="footer-payment">
        <strong>Medios de pago</strong>
        <div className="footer-payment-methods">
          <span>Visa</span><span>Mastercard</span><span>Yape</span>
        </div>
      </div>
      <span>© {new Date().getFullYear()} CloudShop AI.</span>
    </footer>
  );
}

export default Footer;
