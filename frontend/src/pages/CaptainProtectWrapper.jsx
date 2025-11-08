import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { CaptainDataContext } from "../context/CapatainContext";
import { useNavigate } from "react-router-dom";

const CaptainProtectWrapper = ({ children }) => {
    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    const { captain, setCaptain } = useContext(CaptainDataContext);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) return navigate("/captain-login");

        axios
            .get(`${import.meta.env.VITE_BASE_URL}/captains/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then((res) => {
                setCaptain(res.data);
                setLoading(false);
            })
            .catch(() => {
                localStorage.removeItem("token");
                navigate("/captain-login");
            });
    }, [token]);

    if (loading) return <div>Loading...</div>;

    return <>{children}</>;
};

export default CaptainProtectWrapper;
