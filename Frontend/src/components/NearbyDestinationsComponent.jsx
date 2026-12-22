
import { useState } from 'react'
import '../componentDesign/nearbyDestinationsDesign.css'

function NearbyDestinationsComponent() {
    const [destinations, setDestinations] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [searched, setSearched] = useState(false)

    const findNearbyDestinations = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.')
            return
        }

        setLoading(true)
        setError('')
        setSearched(false)
        setDestinations([])

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const latitude = position.coords.latitude
                const longitude = position.coords.longitude

                try {
                    const response = await fetch(
                        `http://localhost:5000/api/destinations/nearby?latitude=${latitude}&longitude=${longitude}`
                    )

                    const data = await response.json()

                    if (!response.ok) {
                        throw new Error(data.message || 'Could not find nearby destinations.')
                    }

                    setDestinations(data.destinations || [])
                    setSearched(true)
                } catch (error) {
                    setError(error.message)
                } finally {
                    setLoading(false)
                }
            },
            (error) => {
                if (error.code === 1) {
                    setError('Location permission was denied.')
                } else if (error.code === 2) {
                    setError('Your current location is unavailable.')
                } else {
                    setError('Location request timed out. Please try again.')
                }

                setLoading(false)
            },
            {
                enableHighAccuracy: true,
                timeout: 10000
            }
        )
    }

    return (
        <section className="nearby-destinations">
            <h2>Destinations Near You</h2>

            <p>Find destinations within 5 km of your current location.</p>

            <button type="button" onClick={findNearbyDestinations} disabled={loading}>
                {loading ? 'Searching...' : 'Find Nearby Destinations'}
            </button>

            {error && <p>{error}</p>}

            {searched && destinations.length === 0 && (
                <p>No destinations found within 5 km.</p>
            )}

            {destinations.map((destination) => (
                <div key={destination._id}>
                    <h3>{destination.name}</h3>
                    <p>{destination.country}</p>
                </div>
            ))}
        </section>
    )
}

export default NearbyDestinationsComponent
