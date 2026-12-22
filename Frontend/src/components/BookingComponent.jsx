
import { useEffect, useState } from 'react'
import '../componentDesign/bookingDesign.css'

function BookingComponent() {
    const [hotels, setHotels] = useState([])
    const [hotel, setHotel] = useState('')
    const [checkIn, setCheckIn] = useState('')
    const [checkOut, setCheckOut] = useState('')
    const [guests, setGuests] = useState(1)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const getHotels = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/hotels')
                const data = await response.json()

                setHotels(data.hotels || [])
            } catch (error) {
                console.error('Error fetching hotels:', error)
            }
        }

        getHotels()
    }, [])

    const handleBooking = async (e) => {
        e.preventDefault()
        setMessage('')

        const token = localStorage.getItem('token')

        if (!token) {
            setMessage('Please log in before booking.')
            return
        }

        if (new Date(checkOut) <= new Date(checkIn)) {
            setMessage('Check-out must be after check-in.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch('http://localhost:5000/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    hotel,
                    checkIn,
                    checkOut,
                    guests
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Booking failed')
            }

            setMessage('Booking created successfully!')
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="booking-section">
            <div className="booking-heading">
                <p>PLAN YOUR STAY</p>
                <h2>Book Your Hotel</h2>
            </div>

            <form className="booking-form" onSubmit={handleBooking}>
                <div>
                    <label>Choose Hotel</label>
                    <select
                        value={hotel}
                        onChange={(e) => setHotel(e.target.value)}
                        required
                    >
                        <option value="">Select a hotel</option>

                        {hotels.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Check-in</label>
                    <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Check-out</label>
                    <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        min={checkIn || undefined}
                        required
                    />
                </div>

                <div>
                    <label>Guests</label>
                    <input
                        type="number"
                        min="1"
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Booking...' : 'Continue Booking'}
                </button>

                {message && <p>{message}</p>}
            </form>
        </section>
    )
}

export default BookingComponent
