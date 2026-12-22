
import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import '../componentDesign/reviewDesign.css'

function ReviewComponent() {
    const [hotels, setHotels] = useState([])
    const [selectedHotel, setSelectedHotel] = useState('')
    const [reviews, setReviews] = useState([])
    const [averageRating, setAverageRating] = useState(0)
    const [totalReviews, setTotalReviews] = useState(0)
    const [rating, setRating] = useState(5)
    const [comment, setComment] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [currentUser, setCurrentUser] = useState(null)
    const [message, setMessage] = useState('')

    const token = localStorage.getItem('token')

    const getHotels = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/hotels')
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load hotels.')
            }

            setHotels(data.hotels || data)
        } catch (error) {
            setMessage(error.message)
        }
    }

    const getCurrentUser = async () => {
        if (!token) return

        try {
            const response = await fetch('http://localhost:5000/api/auth/me', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (response.ok) {
                setCurrentUser(data.user || data)
            }
        } catch (error) {
            setMessage(error.message)
        }
    }

    const getReviews = async (hotelId) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/reviews/hotel/${hotelId}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load reviews.')
            }

            setReviews(data.reviews || [])
            setAverageRating(data.averageRating || 0)
            setTotalReviews(data.totalReviews || 0)
        } catch (error) {
            setMessage(error.message)
        }
    }

    useEffect(() => {
        getHotels()
        getCurrentUser()
    }, [])

    useEffect(() => {
        if (!selectedHotel) {
            setReviews([])
            setAverageRating(0)
            setTotalReviews(0)
            return
        }

        getReviews(selectedHotel)

        const socket = io('http://localhost:5000')

        socket.emit('joinHotel', selectedHotel)

        socket.on('newReview', () => {
            getReviews(selectedHotel)
        })

        return () => {
            socket.disconnect()
        }
    }, [selectedHotel])

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!token) {
            setMessage('Please log in before submitting a review.')
            return
        }

        const url = editingId
            ? `http://localhost:5000/api/reviews/${editingId}`
            : 'http://localhost:5000/api/reviews'

        try {
            const response = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(
                    editingId
                        ? { rating, comment }
                        : { hotel: selectedHotel, rating, comment }
                )
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not save review.')
            }

            setMessage(data.message)
            setRating(5)
            setComment('')
            setEditingId(null)

            await getReviews(selectedHotel)
        } catch (error) {
            setMessage(error.message)
        }
    }

    const handleEdit = (review) => {
        setEditingId(review._id)
        setRating(review.rating)
        setComment(review.comment)
        setMessage('')
    }

    const handleDelete = async (id) => {
        if (!token) {
            setMessage('Please log in first.')
            return
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/reviews/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not delete review.')
            }

            setMessage(data.message)
            await getReviews(selectedHotel)
        } catch (error) {
            setMessage(error.message)
        }
    }

    return (
        <section className="review-section">
            <h2>Hotel Reviews & Ratings</h2>

            <label>Select Hotel</label>

            <select
                value={selectedHotel}
                onChange={(e) => {
                    setSelectedHotel(e.target.value)
                    setEditingId(null)
                    setComment('')
                    setMessage('')
                }}
            >
                <option value="">Choose a hotel</option>

                {hotels.map((hotel) => (
                    <option key={hotel._id} value={hotel._id}>
                        {hotel.name}
                    </option>
                ))}
            </select>

            {selectedHotel && (
                <>
                    <div className="review-summary">
                        <h3>{averageRating} / 5</h3>
                        <p>{totalReviews} reviews</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <h3>{editingId ? 'Edit Your Review' : 'Write a Review'}</h3>

                        <label>Rating</label>

                        <select
                            value={rating}
                            onChange={(e) => setRating(Number(e.target.value))}
                        >
                            <option value={5}>5 Stars</option>
                            <option value={4}>4 Stars</option>
                            <option value={3}>3 Stars</option>
                            <option value={2}>2 Stars</option>
                            <option value={1}>1 Star</option>
                        </select>

                        <label>Comment</label>

                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Write your review..."
                            required
                        />

                        <button type="submit">
                            {editingId ? 'Update Review' : 'Submit Review'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null)
                                    setRating(5)
                                    setComment('')
                                }}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </form>

                    <div className="review-list">
                        <h3>Customer Reviews</h3>

                        {reviews.length === 0 && <p>No reviews yet.</p>}

                        {reviews.map((review) => (
                            <div className="review-card" key={review._id}>
                                <h4>{review.user?.name || 'User'}</h4>
                                <p>Rating: {review.rating} / 5</p>
                                <p>{review.comment}</p>

                                {currentUser?._id === review.user?._id && (
                                    <>
                                        <button onClick={() => handleEdit(review)}>
                                            Edit
                                        </button>

                                        <button onClick={() => handleDelete(review._id)}>
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}

            {message && <p>{message}</p>}
        </section>
    )
}

export default ReviewComponent
