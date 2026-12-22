import { useEffect, useState } from 'react'
import '../componentDesign/featuredHotelsDesign.css'

function FeaturedHotelsComponent() {
    const [hotels, setHotels] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getHotels = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/hotels')
                const data = await response.json()

                setHotels(data.hotels || [])
            } catch (error) {
                console.error('Error fetching hotels:', error)
            } finally {
                setLoading(false)
            }
        }

        getHotels()
    }, [])

    if (loading) {
        return <p>Loading hotels...</p>
    }

    return (
        <section className="featured-hotels" id="hotels">
            <div className="hotels-heading">
                <p>FIND YOUR STAY</p>
                <h2>Featured Hotels</h2>
                <span>Explore comfortable places for your next trip.</span>
            </div>

            <div className="hotel-cards">
                {hotels.map((hotel) => (
                    <div className="hotel-card" key={hotel._id}>
                        <div className="hotel-card-info">
                            <h3>{hotel.name}</h3>
                            <p>{hotel.destination?.name}, {hotel.destination?.country}</p>
                            <p>{hotel.address}</p>
                            <h4>${hotel.pricePerNight} / night</h4>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default FeaturedHotelsComponent