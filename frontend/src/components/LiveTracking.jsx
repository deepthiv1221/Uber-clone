import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import L from 'leaflet'
import axios from 'axios'

// Custom icon for captains
const captainIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3097/3097170.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

const LiveTracking = ({ pickup, destination }) => {
  const [pickupCoordinates, setPickupCoordinates] = useState([12.9716, 77.5946]); // Default Bengaluru
  const [captains, setCaptains] = useState([]);

  // Fetch nearby captains
  useEffect(() => {
    const fetchNearbyCaptains = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/get-captains-radius`,
          {
            params: {
              ltd: pickupCoordinates[0],
              lng: pickupCoordinates[1],
              radius: 5 // 5 km radius
            },
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
        console.log('📍 Nearby captains:', response.data);
        setCaptains(response.data);
      } catch (err) {
        console.log('Error fetching captains:', err);
      }
    };

    const interval = setInterval(fetchNearbyCaptains, 5000); // Update every 5 seconds
    fetchNearbyCaptains(); // Initial fetch

    return () => clearInterval(interval);
  }, [pickupCoordinates]);

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 0,
        pointerEvents: 'none'
      }}
    >
      <MapContainer
        center={pickupCoordinates}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        
        {/* Pickup marker */}
        <Marker position={pickupCoordinates}>
          <Popup>Pickup Location</Popup>
        </Marker>

        {/* Captain markers */}
        {captains.map((captain, index) => (
          captain.location && captain.location.coordinates && captain.location.coordinates.length === 2 ? (
            <Marker
              key={captain._id || index}
              position={[captain.location.coordinates[1], captain.location.coordinates[0]]} // [lat, lng]
              icon={captainIcon}
            >
              <Popup>
                <div>
                  <p className="font-semibold">{captain.fullname?.firstname} {captain.fullname?.lastname}</p>
                  <p className="text-sm">{captain.vehicle?.vehicleType}</p>
                  <p className="text-xs text-gray-600">{captain.vehicle?.plate}</p>
                </div>
              </Popup>
            </Marker>
          ) : null
        ))}
      </MapContainer>
    </div>
  )
}

export default LiveTracking
