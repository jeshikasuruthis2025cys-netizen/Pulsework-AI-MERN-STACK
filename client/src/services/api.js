import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
    timeout: 60000
});

API.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("pulseworks_token") ||
            localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Let Axios set the correct Content-Type and multipart boundary.
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
            delete config.headers["content-type"];
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default API;