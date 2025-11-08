const axios = require('axios');
const captainModel = require('../models/captain.model');

// ✅ Reusable axios instance with forced IPv4
const http = axios.create({
    headers: {
        "User-Agent": "Mozilla/5.0 (Uber Clone Educational Project)"
    },
    timeout: 15000,  // ✅ increased timeout
    family: 4        // force IPv4
});

// ✅ GET ADDRESS → COORDINATES
module.exports.getAddressCoordinate = async (address) => {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;

    console.log("🔍 Searching address:", address);
    console.log("🌐 URL:", url);

    try {
        const response = await http.get(url);

        console.log("📦 Response:", response.data);

        if (!response.data.length) {
            throw new Error("No results found for address");
        }

        const loc = response.data[0];

        return {
            ltd: parseFloat(loc.lat),
            lng: parseFloat(loc.lon)
        };
    } catch (err) {
        console.error("❌ Error in getAddressCoordinate:", err.message);
        return null; // ✅ Prevent backend crash
    }
};



// ✅ AUTOCOMPLETE SEARCH
module.exports.getAutoCompleteSuggestions = async (input) => {
    if (!input) throw new Error("query is required");

    const url =
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(input)}&format=json&addressdetails=1&limit=5`;

    console.log("🔎 Autocomplete URL:", url);

    try {
        const response = await http.get(url);

        return response.data.map(place => place.display_name);
    } catch (err) {
        console.error("❌ API Error (autocomplete):", err.message);
        return []; // ✅ Prevent crash
    }
};



// ✅ GET DISTANCE & TIME (OSRM routing)
module.exports.getDistanceTime = async (origin, destination) => {
    if (!origin || !destination) throw new Error("Origin & Destination required");

    try {
        const originCoords = await module.exports.getAddressCoordinate(origin);
        const destCoords   = await module.exports.getAddressCoordinate(destination);

        if (!originCoords || !destCoords) {
            throw new Error("Coordinates not found");
        }

        const url =
          `http://router.project-osrm.org/route/v1/driving/${originCoords.lng},${originCoords.ltd};${destCoords.lng},${destCoords.ltd}?overview=false`;

        console.log("🚗 Routing URL:", url);

        const response = await axios.get(url);

        if (response.data.code !== "Ok") {
            throw new Error("No route found");
        }

        const route = response.data.routes[0];

        return {
            distance: {
                value: route.distance,
                text: `${(route.distance / 1000).toFixed(2)} km`
            },
            duration: {
                value: route.duration,
                text: `${Math.round(route.duration / 60)} mins`
            }
        };
    } catch (err) {
        console.error("❌ Error in getDistanceTime:", err.message);
        return null;
    }
};



// ✅ GET NEARBY CAPTAINS (Geo query)
module.exports.getCaptainsInTheRadius = async (ltd, lng, radiusKm) => {
    return await captainModel.find({
        location: {
            $geoWithin: {
                $centerSphere: [[lng, ltd], radiusKm / 6371]  // ✅ Convert KM to radians
            }
        }
    });
};
