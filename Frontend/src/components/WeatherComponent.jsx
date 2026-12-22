
import { useEffect, useState } from 'react'
import '../componentDesign/weatherDesign.css'

function WeatherComponent() {
    const [destinations, setDestinations] = useState([])
    const [destinationId, setDestinationId] = useState('')
    const [weather, setWeather] = useState(null)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const getDestinations = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/destinations'
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || 'Could not load destinations.')
                }

                setDestinations(data.destinations || [])
            } catch (error) {
                setMessage(error.message)
            }
        }

        getDestinations()
    }, [])

    const getWeather = async (e) => {
        e.preventDefault()

        if (!destinationId) {
            setMessage('Please select a destination.')
            return
        }

        setLoading(true)
        setMessage('')
        setWeather(null)

        try {
            const response = await fetch(
                `http://localhost:5000/api/weather?destinationId=${encodeURIComponent(destinationId)}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not get weather.')
            }

            setWeather(data)
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="weather-section">
            <div className="weather-heading">
                <p>CHECK THE WEATHER</p>
                <h2>Destination Weather</h2>
            </div>

            <form className="weather-form" onSubmit={getWeather}>
                <select
                    value={destinationId}
                    onChange={(e) => setDestinationId(e.target.value)}
                    required
                >
                    <option value="">Select a destination</option>

                    {destinations.map((destination) => (
                        <option
                            key={destination._id}
                            value={destination._id}
                        >
                            {destination.name}, {destination.country}
                        </option>
                    ))}
                </select>

                <button
                    type="submit"
                    disabled={loading || destinations.length === 0}
                >
                    {loading ? 'Checking...' : 'Get Weather'}
                </button>
            </form>

            {message && <p>{message}</p>}

            {weather && (
                <div className="weather-card">
                    <h3>{weather.destination}, {weather.country}</h3>

                    <h2>{weather.temperature}°C</h2>

                    <p>Feels Like: {weather.feelsLike}°C</p>
                    <p>Humidity: {weather.humidity}%</p>
                    <p>Wind Speed: {weather.windSpeed} km/h</p>
                    <p>Precipitation: {weather.precipitation} mm</p>
                    <p>Weather Code: {weather.weatherCode}</p>
                    <p>{weather.isDay ? 'Daytime' : 'Nighttime'}</p>

                    <h3>5-Day Forecast</h3>

                    <div className="weather-forecast">
                        {weather.forecast.map((day) => (
                            <div key={day.date} className="forecast-day">
                                <h4>{day.date}</h4>
                                <p>Maximum: {day.maxTemperature}°C</p>
                                <p>Minimum: {day.minTemperature}°C</p>
                                <p>Precipitation: {day.precipitation} mm</p>
                                <p>Weather Code: {day.weatherCode}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}

export default WeatherComponent
