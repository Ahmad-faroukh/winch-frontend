import axios from "axios";

const isValid = (key) => !!localStorage.getItem(key)?.trim();

// create a single instance of axios to use for the whole app
const instance = axios.create({
    withCredentials: true,
    withXSRFToken: true,
    baseURL: import.meta.env.VITE_API_ENDPOINT,
});


instance.interceptors.request.use((request) => {
    request.headers['Accept'] = 'application/json';
    request.headers['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
    return request;
});

instance.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // redirects to login page if token is removed or expired
        if (error.response.status === 401 && window.location.pathname !== '/login') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            location.href = '/login';
        }
        return Promise.reject(error);
    }
);
export default instance;
