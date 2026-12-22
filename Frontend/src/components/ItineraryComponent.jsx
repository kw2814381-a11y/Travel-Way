
import { useEffect, useState } from 'react'
import '../componentDesign/itineraryDesign.css'

function ItineraryComponent() {
    const [destinations, setDestinations] = useState([])
    const [destination, setDestination] = useState('')
    const [title, setTitle] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [activities, setActivities] = useState([
        {
            day: 1,
            name: '',
            description: '',
            location: '',
            time: ''
        }
    ])
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const getDestinations = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/destinations')
                const data = await response.json()

                setDestinations(data.destinations || [])
            } catch (error) {
                console.error('Error fetching destinations:', error)
            }
        }

        getDestinations()
    }, [])

    const handleActivityChange = (index, field, value) => {
        const updatedActivities = [...activities]
        updatedActivities[index][field] = value
        setActivities(updatedActivities)
    }

    const addActivity = () => {
        setActivities([
            ...activities,
            {
                day: activities.length + 1,
                name: '',
                description: '',
                location: '',
                time: ''
            }
        ])
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage('')

        const token = localStorage.getItem('token')

        if (!token) {
            setMessage('Please log in before creating an itinerary.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch('http://localhost:5000/api/itineraries', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    destination,
                    title,
                    startDate,
                    endDate,
                    activities
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not create itinerary.')
            }

            setMessage('Itinerary created successfully!')
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="itinerary-section">
            <div className="itinerary-heading">
                <p>PLAN YOUR JOURNEY</p>
                <h2>Create Your Travel Itinerary</h2>
            </div>

            <form className="itinerary-form" onSubmit={handleSubmit}>
                <div>
                    <label>Trip Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Paris Holiday"
                        required
                    />
                </div>

                <div>
                    <label>Destination</label>
                    <select
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        required
                    >
                        <option value="">Select destination</option>

                        {destinations.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name}, {item.country}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={startDate || undefined}
                        required
                    />
                </div>

                <div className="activities-heading">
                    <h3>Trip Activities</h3>
                </div>

                {activities.map((activity, index) => (
                    <div className="activity-form" key={index}>
                        <h4>Activity {index + 1}</h4>

                        <label>Day</label>
                        <input
                            type="number"
                            min="1"
                            value={activity.day}
                            onChange={(e) =>
                                handleActivityChange(index, 'day', Number(e.target.value))
                            }
                            required
                        />

                        <label>Activity Name</label>
                        <input
                            type="text"
                            value={activity.name}
                            onChange={(e) =>
                                handleActivityChange(index, 'name', e.target.value)
                            }
                            placeholder="e.g. Visit Eiffel Tower"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            value={activity.description}
                            onChange={(e) =>
                                handleActivityChange(index, 'description', e.target.value)
                            }
                        />

                        <label>Location</label>
                        <input
                            type="text"
                            value={activity.location}
                            onChange={(e) =>
                                handleActivityChange(index, 'location', e.target.value)
                            }
                        />

                        <label>Time</label>
                        <input
                            type="text"
                            value={activity.time}
                            onChange={(e) =>
                                handleActivityChange(index, 'time', e.target.value)
                            }
                            placeholder="e.g. 10:00 AM"
                        />
                    </div>
                ))}

                <button type="button" onClick={addActivity}>
                    Add Another Activity
                </button>

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Itinerary'}
                </button>

                {message && <p>{message}</p>}
            </form>
        </section>
    )
}

export default ItineraryComponent
