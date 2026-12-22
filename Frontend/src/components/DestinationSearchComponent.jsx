
import { useState } from 'react'
import '../componentDesign/destinationSearchDesign.css'

function DestinationSearchComponent() {
    const [search, setSearch] = useState('')
    const [suggestions, setSuggestions] = useState([])
    const [nearbyDestinations, setNearbyDestinations] = useState([])
    const [locationLoading, setLocationLoading] = useState(false)
    const [locationError, setLocationError] = useState('')

    const getDestinationKey = (destination) =>
        destination._id || `${destination.name}-${destination.country}`

    const handleSearch = async (value) => {
        setSearch(value)

        if (value.trim().length === 0) {
            setSuggestions([])
            return
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/destinations/suggest?q=${encodeURIComponent(value)}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Search failed')
            }

            setSuggestions(data.destinations || [])
        } catch (error) {
            console.error('Search error:', error)
        }
    }

    const findNearbyDestinations = () => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser.')
            return
        }

        setLocationLoading(true)
        setLocationError('')
        setNearbyDestinations([])

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords

                try {
                    const response = await fetch(
                        `http://localhost:5000/api/destinations/nearby?latitude=${latitude}&longitude=${longitude}`
                    )

                    const data = await response.json()

                    if (!response.ok) {
                        throw new Error(data.message || 'Unable to find nearby destinations')
                    }

                    setNearbyDestinations(data.destinations || [])

                    if (!data.destinations?.length) {
                        setLocationError('No destinations found within 5 km of your location.')
                    }
                } catch (error) {
                    setLocationError(error.message)
                } finally {
                    setLocationLoading(false)
                }
            },
            (error) => {
                if (error.code === 1) {
                    setLocationError('Location permission was denied. Please allow location access.')
                } else if (error.code === 2) {
                    setLocationError('Your current location is unavailable.')
                } else {
                    setLocationError('Location request timed out. Please try again.')
                }

                setLocationLoading(false)
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        )
    }

    return (
        <section className="destination-search">
            <div className="destination-content">
                <p className="destination-subtitle">EXPLORE THE WORLD</p>

                <h1>
                    Discover Your Next
                    <span> Adventure</span>
                </h1>

                <p className="destination-description">
                    Find amazing destinations, comfortable hotels, and unforgettable
                    experiences with Travel Way.
                </p>

                <div className="destination-search-box">
                    <input
                        type="text"
                        placeholder="Where do you want to go?"
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                    />

                    <button type="button">Search</button>

                    {suggestions.length > 0 && (
                        <div className="destination-suggestions">
                            {suggestions.map((destination) => (
                                <div key={getDestinationKey(destination)}>
                                    {destination.name}, {destination.country}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="nearby-search">
                    <button
                        type="button"
                        onClick={findNearbyDestinations}
                        disabled={locationLoading}
                    >
                        {locationLoading ? 'Finding nearby destinations...' : 'Use My Location'}
                    </button>

                    {locationError && (
                        <p className="nearby-error">{locationError}</p>
                    )}

                    {nearbyDestinations.length > 0 && (
                        <div className="nearby-results">
                            <h3>Destinations Near You</h3>

                            {nearbyDestinations.map((destination) => (
                                <div key={getDestinationKey(destination)}>
                                    <h4>{destination.name}</h4>
                                    <p>{destination.country}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}

export default DestinationSearchComponent
