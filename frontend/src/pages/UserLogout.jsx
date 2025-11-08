import React, { useEffect, useContext } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { SocketContext } from '../context/SocketContext'

export const UserLogout = () => {

    const token = localStorage.getItem('token')
    const navigate = useNavigate()
    const { socket } = useContext(SocketContext)

    useEffect(() => {
        if (!token) {
            navigate('/login')
            return
        }

        axios.post(`${import.meta.env.VITE_BASE_URL}/users/logout`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }).then((response) => {
            if (response.status === 200) {
                localStorage.removeItem('token')
                socket.disconnect()
                navigate('/login')
            }
        }).catch(() => {
            localStorage.removeItem('token')
            navigate('/login')
        })
    }, [token, navigate, socket])

    return (
        <div>Logging out...</div>
    )
}

export default UserLogout
