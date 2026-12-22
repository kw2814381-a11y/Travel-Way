
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageButton from '../language/LanguageButton'
import '../componentDesign/navbarDesign.css'

function NavbarComponent() {
    const { t } = useTranslation()

    return (
        <nav className="navbar">
            <div className="navbar-logo">
                Travel<span>Way</span>
            </div>

            <ul className="navbar-links">
                <li><Link to="/">{t('home')}</Link></li>
                <li><Link to="/itinerary">Itinerary</Link></li>
            </ul>

            <div className="navbar-buttons">
                <LanguageButton />
                <Link to="/login" className="login-button">{t('login')}</Link>
                <Link to="/register" className="signup-button">{t('register')}</Link>
            </div>
        </nav>
    )
}

export default NavbarComponent
