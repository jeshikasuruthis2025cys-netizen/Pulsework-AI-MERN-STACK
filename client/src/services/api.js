import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
    withCredentials: true
});

// =====================================
// ACCESS TOKEN MEMORY STORAGE
// =====================================

let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const clearAccessToken = () => {
    accessToken = null;
};

export const getAccessToken = () => {
    return accessToken;
};

// =====================================
// REQUEST INTERCEPTOR
// =====================================

API.interceptors.request.use(
    (config) => {

        // Add access token
        if (accessToken) {
            config.headers.Authorization =
                `Bearer ${accessToken}`;
        }

        // Let Axios/browser set the correct
        // multipart boundary for FormData.
        if (
            typeof FormData !== "undefined" &&
            config.data instanceof FormData
        ) {
            if (config.headers?.delete) {
                config.headers.delete("Content-Type");
            } else {
                delete config.headers["Content-Type"];
                delete config.headers["content-type"];
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// =====================================
// AUTOMATIC TOKEN REFRESH
// =====================================

let refreshPromise = null;

API.interceptors.response.use(
    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/auth/login") &&
            !originalRequest.url?.includes("/auth/register") &&
            !originalRequest.url?.includes("/auth/refresh")
        ) {

            originalRequest._retry = true;

            try {

                if (!refreshPromise) {

                    refreshPromise = axios.post(
                        "http://localhost:5000/api/auth/refresh",
                        {},
                        {
                            withCredentials: true
                        }
                    )
                    .then((response) => {

                        const newToken =
                            response.data.accessToken;

                        if (!newToken) {
                            throw new Error(
                                "Access token missing"
                            );
                        }

                        setAccessToken(newToken);

                        return newToken;

                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
                }

                const newToken = await refreshPromise;

                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`;

                return API(originalRequest);

            } catch (refreshError) {

                clearAccessToken();

                localStorage.removeItem("pulseworksUser");

            if (typeof window !== "undefined") {
                window.dispatchEvent(new Event("auth:expired"));
            }

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default API;