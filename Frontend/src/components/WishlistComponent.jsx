
import { useEffect, useState } from 'react'
import '../componentDesign/wishlistDesign.css'

function WishlistComponent() {
    const [destinations, setDestinations] = useState([])
    const [wishlist, setWishlist] = useState([])
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const token = localStorage.getItem('token')

    const getDestinations = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/destinations')
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load destinations.')
            }

            setDestinations(data.destinations || data)
        } catch (error) {
            setMessage(error.message)
        }
    }

    const getWishlist = async () => {
        if (!token) {
            setMessage('Please log in to view your wishlist.')
            return
        }

        try {
            setLoading(true)

            const response = await fetch('http://localhost:5000/api/wishlist', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load wishlist.')
            }

            setWishlist(data.savedDestinations || [])
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getDestinations()
        getWishlist()
    }, [])

    const addToWishlist = async (destinationId) => {
        if (!token) {
            setMessage('Please log in before saving destinations.')
            return
        }

        try {
            const response = await fetch(
                'http://localhost:5000/api/wishlist/destinations',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ destinationId })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not add destination.')
            }

            setMessage(data.message)
            await getWishlist()
        } catch (error) {
            setMessage(error.message)
        }
    }

    const removeFromWishlist = async (destinationId) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/wishlist/destinations/${destinationId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not remove destination.')
            }

            setMessage(data.message)
            await getWishlist()
        } catch (error) {
            setMessage(error.message)
        }
    }

    const savedDestinationIds = wishlist.map(
        (destination) => destination._id
    )

    return (
        <section className="wishlist-section">
            <h2>Saved Destinations</h2>

            {message && <p>{message}</p>}

            <div className="wishlist-destinations">
                <h3>Explore Destinations</h3>

                {destinations.map((destination) => {
                    const isSaved = savedDestinationIds.includes(destination._id)

                    return (
                        <div className="wishlist-card" key={destination._id}>
                            <h4>{destination.name}</h4>
                            <p>{destination.country}</p>

                            <button
                                onClick={() => addToWishlist(destination._id)}
                                disabled={isSaved}
                            >
                                {isSaved ? 'Saved' : 'Add to Wishlist'}
                            </button>
                        </div>
                    )
                })}
            </div>

            <div className="wishlist-saved">
                <h3>My Wishlist</h3>

                {loading && <p>Loading...</p>}

                {!loading && wishlist.length === 0 && (
                    <p>You have no saved destinations.</p>
                )}

                {!loading && wishlist.map((destination) => (
                    <div className="wishlist-card" key={destination._id}>
                        <h4>{destination.name}</h4>
                        <p>{destination.country}</p>

                        <button
                            onClick={() => removeFromWishlist(destination._id)}
                        >
                            Remove
                        </button>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default WishlistComponent
