import React, { useEffect, useRef, useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import CaptainDetails from '../components/CaptainDetails'
import RidePopUp from '../components/RidePopUp'
import { ConfirmRidePopUp } from '../components/ConfirmRidePopUp'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SocketContext } from '../context/SocketContext'
import { CaptainDataContext } from '../context/CaptainContext'
import axios from 'axios'
import LiveTracking from '../components/LiveTracking'

export const CaptainHome = () => {
  const [ridePopupPanel, setRidePopupPanel] = useState(false)
  const ridePopupPanelRef = useRef(null)
  const [confirmRidePopupPanel, setConfirmRidePopupPanel] = useState(false)
  const confirmRidePopupPanelRef = useRef(null)
  const { socket } = useContext(SocketContext)
  const { captain } = useContext(CaptainDataContext)
  const [ride, setRide] = useState(null)

  useEffect(() => {
    if (!captain || !socket) return

    socket.emit('join', {
      userId: captain._id,
      userType: 'captain'
    })

    const updateLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
          socket.emit('update-location-captain', {
            userId: captain._id,
            location: {
              ltd: position.coords.latitude,
              lng: position.coords.longitude
            }
          })
        })
      }
    }

    const locationInterval = setInterval(updateLocation, 10000)
    updateLocation()

    return () => clearInterval(locationInterval)
  }, [captain, socket])

  useEffect(() => {
  if (!socket) return

  socket.on('ride-request', data => { // 🔁 CHANGE 'new-ride' → 'ride-request'
    setRide(data)
    setRidePopupPanel(true)
  })

  return () => {
    socket.off('ride-request') // 🔁 same here
  }
}, [socket])


  async function confirmRide() {
    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/rides/confirm`, {
        rideId: ride._id
        //captainId: captain._id
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })

      setRidePopupPanel(false)
      setConfirmRidePopupPanel(true)
    } catch (err) {
      console.error('Failed to confirm ride:', err)
    }
  }

  useGSAP(() => {
    if (ridePopupPanel) {
      gsap.to(ridePopupPanelRef.current, { transform: 'translateY(0)' })
    } else {
      gsap.to(ridePopupPanelRef.current, { transform: 'translateY(100%)' })
    }
  }, [ridePopupPanel])

  useGSAP(() => {
    if (confirmRidePopupPanel) {
      gsap.to(confirmRidePopupPanelRef.current, { transform: 'translateY(0)' })
    } else {
      gsap.to(confirmRidePopupPanelRef.current, { transform: 'translateY(100%)' })
    }
  }, [confirmRidePopupPanel])

  if (!captain) return <div>Loading...</div>

  return (
    <div className='h-screen relative overflow-hidden'>
      <img
        className='w-16 absolute left-5 top-5 z-20'
        src="https://upload.wikimedia.org/wikipedia/commons/c/cc/Uber_logo_2018.png"
        alt="Logo"
      />

      {/* Map Background */}
      <div className='h-screen w-screen z-0'>
        <LiveTracking isCaptain={true} />
      </div>

      {/* Bottom Panel for Details */}
      <div className='absolute bottom-0 w-full z-10 bg-white p-6'>
        <CaptainDetails />
      </div>

      {/* Ride Popup */}
      <div ref={ridePopupPanelRef} className='fixed w-full z-20 bottom-0 translate-y-full bg-white px-3 py-10 pt-12'>
        <RidePopUp
          ride={ride}
          setRidePopupPanel={setRidePopupPanel}
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          confirmRide={confirmRide}
        />
      </div>

      {/* Confirm Ride Popup */}
      <div ref={confirmRidePopupPanelRef} className='fixed w-full h-screen z-20 bottom-0 translate-y-full bg-white px-3 py-10 pt-12'>
        <ConfirmRidePopUp
          ride={ride}
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          setRidePopupPanel={setRidePopupPanel}
        />
      </div>
    </div>
  )
}

export default CaptainHome
