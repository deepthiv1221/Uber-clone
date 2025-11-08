import React, { createContext } from "react";
import { io } from "socket.io-client";

export const SocketContext = createContext();

let socket = io(import.meta.env.VITE_BASE_URL, {
    autoConnect: false,
    auth: {
        token: localStorage.getItem("token") || ""
    }
});

const SocketProvider = ({ children }) => {
    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketProvider;
