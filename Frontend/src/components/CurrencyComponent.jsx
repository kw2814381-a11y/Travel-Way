
import { useState, useMemo } from 'react'
import '../componentDesign/currencyDesign.css'

function CurrencyComponent() {
    const [amount, setAmount] = useState('')
    const [from, setFrom] = useState('USD')
    const [to, setTo] = useState('EUR')
    const [result, setResult] = useState(null)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const convertedAmount = useMemo(() => {
        if (!result) {
            return null
        }

        return Number(
            (Number(amount) * result.exchangeRate).toFixed(2)
        )
    }, [amount, result])

    const convertCurrency = async (e) => {
        e.preventDefault()

        setLoading(true)
        setMessage('')
        setResult(null)

        try {
            const response = await fetch(
                `http://localhost:5000/api/currency/convert?amount=${amount}&from=${from}&to=${to}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Currency conversion failed.')
            }

            setResult(data)
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="currency-section">
            <div className="currency-heading">
                <p>PLAN YOUR TRAVEL BUDGET</p>
                <h2>Currency Converter</h2>
            </div>

            <form className="currency-form" onSubmit={convertCurrency}>
                <div>
                    <label>Amount</label>
                    <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter amount"
                        required
                    />
                </div>

                <div>
                    <label>From</label>
                    <select value={from} onChange={(e) => setFrom(e.target.value)}>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="EGP">EGP</option>
                        <option value="SAR">SAR</option>
                    </select>
                </div>

                <div>
                    <label>To</label>
                    <select value={to} onChange={(e) => setTo(e.target.value)}>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="EGP">EGP</option>
                        <option value="SAR">SAR</option>
                    </select>
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Converting...' : 'Convert Currency'}
                </button>
            </form>

            {message && <p>{message}</p>}

            {result && (
                <div className="currency-result">
                    <h3>{convertedAmount} {to}</h3>
                    <p>Exchange Rate: {result.exchangeRate}</p>
                    <p>Rate Date: {result.date}</p>
                    <p>Rate Source: {result.source}</p>
                </div>
            )}
        </section>
    )
}

export default CurrencyComponent
