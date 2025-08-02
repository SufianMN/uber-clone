import React, { useState, useEffect } from 'react';
import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const LiveTracking = () => {
    const [currentPosition, setCurrentPosition] = useState({
        latitude: -3.745,
        longitude: -38.523
    });

    useEffect(() => {
        navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            setCurrentPosition({ latitude, longitude });
        });

        const watchId = navigator.geolocation.watchPosition((position) => {
            const { latitude, longitude } = position.coords;
            setCurrentPosition({ latitude, longitude });
        });

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    useEffect(() => {
        const updatePosition = () => {
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                console.log('Position updated:', latitude, longitude);
                setCurrentPosition({ latitude, longitude });
            });
        };

        updatePosition();

        const intervalId = setInterval(updatePosition, 1000); // update every 1 second
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div style={{ width: '100%', height: '100vh' }}>
            <Map
                mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
                initialViewState={{
                    ...currentPosition,
                    zoom: 15
                }}
                viewState={{
                    ...currentPosition,
                    zoom: 15
                }}
                style={{ width: '100%', height: '100%' }}
                mapStyle="mapbox://styles/mapbox/streets-v11"
            >
                <Marker
                    latitude={currentPosition.latitude}
                    longitude={currentPosition.longitude}
                    color="red"
                />
            </Map>
        </div>
    );
};

export default LiveTracking;
