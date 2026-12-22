
import { useEffect, useState } from 'react'
import '../componentDesign/pdfUploadDesign.css'

function PdfUpload() {
    const [title, setTitle] = useState('')
    const [type, setType] = useState('passport')
    const [file, setFile] = useState(null)
    const [documents, setDocuments] = useState([])
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const getDocuments = async () => {
        const token = localStorage.getItem('token')

        try {
            const response = await fetch('http://localhost:5000/api/passports', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Could not load documents.')
            }

            setDocuments(data.passports || [])
        } catch (error) {
            setMessage(error.message)
        }
    }

    useEffect(() => {
        getDocuments()
    }, [])

    const handleUpload = async (e) => {
        e.preventDefault()

        const token = localStorage.getItem('token')

        if (!token) {
            setMessage('Please log in before uploading documents.')
            return
        }

        if (!file) {
            setMessage('Please select a file.')
            return
        }

        setLoading(true)
        setMessage('')

        const formData = new FormData()
        formData.append('title', title)
        formData.append('type', type)
        formData.append('file', file)

        try {
            const response = await fetch('http://localhost:5000/api/passports/upload', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Upload failed.')
            }

            setMessage(data.message)
            setTitle('')
            setFile(null)
            e.target.reset()
            getDocuments()
        } catch (error) {
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    const downloadDocument = async (id, fileName) => {
        const token = localStorage.getItem('token')

        try {
            const response = await fetch(
                `http://localhost:5000/api/passports/${id}/download`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.message || 'Download failed.')
            }

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')

            link.href = url
            link.download = fileName
            link.click()

            window.URL.revokeObjectURL(url)
        } catch (error) {
            setMessage(error.message)
        }
    }

    const deleteDocument = async (id) => {
        const token = localStorage.getItem('token')

        try {
            const response = await fetch(
                `http://localhost:5000/api/passports/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Delete failed.')
            }

            setMessage(data.message)
            getDocuments()
        } catch (error) {
            setMessage(error.message)
        }
    }

    return (
        <section className="pdf-upload-section">
            <h2>Travel Document Vault</h2>

            <form onSubmit={handleUpload}>
                <label>Document Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter document title"
                    required
                />

                <label>Document Type</label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="passport">Passport</option>
                    <option value="visa">Visa</option>
                    <option value="flight_ticket">Flight Ticket</option>
                    <option value="hotel_booking">Hotel Booking</option>
                    <option value="other">Other</option>
                </select>

                <label>Select File</label>
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files[0])}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Uploading...' : 'Upload Document'}
                </button>
            </form>

            {message && <p>{message}</p>}

            <div className="pdf-document-list">
                <h3>My Documents</h3>

                {documents.map((item) => (
                    <div className="pdf-document-card" key={item._id}>
                        <h4>{item.title}</h4>
                        <p>Type: {item.type}</p>
                        <p>File: {item.fileName}</p>

                        <button
                            type="button"
                            onClick={() => downloadDocument(item._id, item.fileName)}
                        >
                            Download
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteDocument(item._id)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default PdfUpload
