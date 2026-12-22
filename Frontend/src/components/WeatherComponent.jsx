
import { useState } from 'react'
import '../componentDesign/weatherDesign.css'

function WeatherComponent() {
    const [city, setCity] = useState('')
    const [weather, setWeather] = useState(null)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const getWeather = async (e) => {
        e.preventDefault()

        setLoading(true)
        setMessage('')
        setWeather(null)

        try {
            const response = await fetch(
                `http://localhost:5000/api/weather?city=${encodeURIComponent(city)}`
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
                <input
                    type="text"
                    placeholder="Enter a city name"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Checking...' : 'Get Weather'}
                </button>
            </form>

            {message && <p>{message}</p>}

            {weather && (
                <div className="weather-card">
                    <h3>{weather.city}, {weather.country}</h3>
                    <h2>{weather.temperature}°C</h2>
                    <p>{weather.description}</p>
                    <p>Feels Like: {weather.feelsLike}°C</p>
                    <p>Humidity: {weather.humidity}%</p>
                    <p>Wind Speed: {weather.windSpeed} m/s</p>
                </div>
            )}
        </section>
    )
}

export default WeatherComponent
