import "./css/Footer.css"; // Подключим стили для красивого отображения внизу страницы

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="main-footer">
      <div className="footer-content">
        <div className="footer-logo">
          <h3>HubStore</h3>
          <p>Ваш удобный маркетплейс</p>
        </div>
        <div className="footer-links">
          <h4>Покупателям</h4>
          <ul>
            <li>
              <a href="#support">Служба поддержки</a>
            </li>
            <li>
              <a href="#rules">Правила платформы</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {currentYear} HubStore. Все права защищены.</p>
      </div>
    </footer>
  );
}

export default Footer;
