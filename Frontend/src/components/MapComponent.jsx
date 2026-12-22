
import { useEffect, useState } from 'react'
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap
} from 'react-leaflet'
import '../componentDesign/mapDesign.css'

function MapBounds({ destinations }) {
    const map = useMap()

    useEffect(() => {
        const positions = destinations
            .filter((destination) =>
                destination.location?.coordinates?.length === 2
            )
            .map((destination) => {
                const [longitude, latitude] = destination.location.coordinates
                return [latitude, longitude]
            })

        if (positions.length === 1) {
            map.setView(positions[0], 10)
        } else if (positions.length > 1) {
            map.fitBounds(positions, { padding: [40, 40] })
        }
    }, [destinations, map])

    return null
}

function MapComponent() {
    const [destinations, setDestinations] = useState([])
    const [error, setError] = useState('')

    useEffect(() => {
        const getDestinations = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/destinations')
                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to load destinations')
                }

                setDestinations(data.destinations || [])
            } catch (error) {
                setError(error.message)
                console.error('Error fetching destinations:', error)
            }
        }

        getDestinations()
    }, [])

    return (
        <section className="destination-map">
            <div className="map-heading">
                <h2>Explore Destinations on the Map</h2>
                <p>Discover destinations around the world.</p>
            </div>

            {error && <p>{error}</p>}

            <MapContainer
                className="map-container"
                center={[48.8566, 2.3522]}
                zoom={5}
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapBounds destinations={destinations} />

                {destinations.map((destination) => {
                    const coordinates = destination.location?.coordinates

                    if (!coordinates || coordinates.length !== 2) {
                        return null
                    }

                    return (
                        <Marker
                            key={destination._id}
                            position={[coordinates[1], coordinates[0]]}
                        >
                            <Popup>
                                {destination.name}, {destination.country}
                            </Popup>
                        </Marker>
                    )
                })}
            </MapContainer>
        </section>
    )
}

export default MapComponent
