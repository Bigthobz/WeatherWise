
import axios from "axios";

async function getClothingProducts(gender, recommendation) {
    try {
        const accessKey = process.env.UNSPLASH_ACCESS_KEY;

        if (!accessKey) {
            console.error("Unsplash API key is missing.");
            return [];
        }

        const searchQuery = `
            ${gender} full body fashion outfit
            ${recommendation}
            stylish street style
        `.replace(/\s+/g, " ").trim();

        const response = await axios.get(
            "https://api.unsplash.com/search/photos",
            {
                headers: {
                    Authorization: `Client-ID ${accessKey}`
                },
                params: {
                    query: searchQuery,
                    per_page: 20,
                    orientation: "portrait",
                    content_filter: "high"
                }
            }
        );

        const photos = response.data.results || [];

        if (photos.length === 0) {
            return [];
        }

        // Randomly select a matching fashion photograph
        const randomIndex = Math.floor(
            Math.random() * photos.length
        );

        const selectedPhoto = photos[randomIndex];

        return [
            {
                id: selectedPhoto.id,
                title: `${gender} outfit recommendation`,
                image: selectedPhoto.urls.regular,
                description:
                    selectedPhoto.alt_description || recommendation,
                attributionUrl: selectedPhoto.links.html
            }
        ];

    } catch (error) {
        console.error(
            "Fashion image search error:",
            error.response?.data || error.message
        );

        return [];
    }
}

export default getClothingProducts;
