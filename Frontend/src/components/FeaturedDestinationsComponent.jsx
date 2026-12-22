
import '../componentDesign/featuredDestinationsDesign.css'

function FeaturedDestinationsComponent() {
    const destinations = [
        {
            name: 'Paris',
            country: 'France',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'
        },
        {
            name: 'London',
            country: 'United Kingdom',
            image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'
        },
        {
            name: 'Rome',
            country: 'Italy',
            image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'
        }
    ]

    return (
        <section className="featured-destinations" id="destinations">
            <div className="featured-heading">
                <p>EXPLORE PLACES</p>
                <h2>Popular Destinations</h2>
                <span>Discover some of the world's most beautiful places.</span>
            </div>

            <div className="destination-cards">
                {destinations.map((destination) => (
                    <div className="destination-card" key={destination.name}>
                        <img src={destination.image} alt={destination.name} />

                        <div className="destination-card-info">
                            <h3>{destination.name}</h3>
                            <p>{destination.country}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default FeaturedDestinationsComponent
