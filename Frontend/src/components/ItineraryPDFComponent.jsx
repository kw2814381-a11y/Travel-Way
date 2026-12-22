
import { useEffect, useState } from 'react'
import '../componentDesign/itineraryPDFDesign.css'

function ItineraryPDFComponent() {
    const [itineraries, setItineraries] = useState([])
    const [selectedItinerary, setSelectedItinerary] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const getItineraries = async () => {
        const token = localStorage.getItem('token')

        if (!token) {
            setMessage('Please log in to download your itineraries.')
            return
        }

        try {
            const response = await fetch('http://localhost:5000/api/itineraries', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load itineraries.')
            }

            setItineraries(data.itineraries || [])
        } catch (error) {
            setMessage(error.message)
        }
    }

    useEffect(() => {
        getItineraries()
    }, [])

    const downloadPDF = async () => {
        const token = localStorage.getItem('token')

        if (!selectedItinerary) {
            setMessage('Please select an itinerary.')
            return
        }

        try {
            setLoading(true)
            setMessage('')

            const response = await fetch(
                `http://localhost:5000/api/itineraries/${selectedItinerary}/pdf`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.message || 'PDF download failed.')
            }

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')

            link.href = url
            link.download = 'Travel-Way-Itinerary.pdf'
            document.body.appendChild(link)
            link.click()
            link.remove()

            window.URL.revokeObjectURL(url)

            setMessage('Itinerary PDF downloaded successfully.')
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="itinerary-pdf-section">
            <h2>Download Your Itinerary</h2>

            <label>Select Itinerary</label>

            <select
                value={selectedItinerary}
                onChange={(e) => setSelectedItinerary(e.target.value)}
            >
                <option value="">Choose an itinerary</option>

                {itineraries.map((itinerary) => (
                    <option key={itinerary._id} value={itinerary._id}>
                        {itinerary.title}
                    </option>
                ))}
            </select>

            <button onClick={downloadPDF} disabled={loading}>
                {loading ? 'Downloading...' : 'Download PDF'}
            </button>

            {message && <p>{message}</p>}
        </section>
    )
}

export default ItineraryPDFComponent
