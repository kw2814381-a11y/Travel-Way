
import { Routes, Route } from 'react-router-dom'
import NavbarComponent from './components/navbarComponent'
import DestinationSearchComponent from './components/DestinationSearchComponent'
import FeaturedDestinationsComponent from './components/FeaturedDestinationsComponent'
import FeaturedHotelsComponent from './components/FeaturedHotelsComponent'
import MapComponent from './components/MapComponent'
import NearbyDestinationsComponent from './components/NearbyDestinationsComponent'
import BookingComponent from './components/BookingComponent'
import LoginComponent from './components/LoginComponent'
import RegisterComponent from './components/RegisterComponent'
import ItineraryComponent from './components/ItineraryComponent'
import CurrencyComponent from './components/CurrencyComponent'
import WeatherComponent from './components/WeatherComponent'
import PdfUpload from './components/pdfUpload'
import ReviewComponent from './components/ReviewComponent'
import WishlistComponent from './components/WishlistComponent'
import ItineraryPDFComponent from './components/ItineraryPDFComponent'
import AdminDashboardComponent from './components/AdminDashboardComponent'
import './App.css'

function HomePage() {
  return (
    <>
      <NavbarComponent />
      <DestinationSearchComponent />
      <FeaturedDestinationsComponent />
      <FeaturedHotelsComponent />
      <MapComponent />
      <NearbyDestinationsComponent />
      <WeatherComponent />
      <CurrencyComponent />
      <PdfUpload />
      <BookingComponent />
      <ReviewComponent />
      <WishlistComponent />
      <ItineraryPDFComponent />
      <AdminDashboardComponent />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/login"
        element={
          <>
            <NavbarComponent />
            <LoginComponent />
          </>
        }
      />

      <Route
        path="/register"
        element={
          <>
            <NavbarComponent />
            <RegisterComponent />
          </>
        }
      />

      <Route
        path="/itinerary"
        element={
          <>
            <NavbarComponent />
            <ItineraryComponent />
          </>
        }
      />
    </Routes>
  )
}

export default App
