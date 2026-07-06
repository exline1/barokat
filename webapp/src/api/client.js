import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'ngrok-skip-browser-warning': 'true',
  },
});

export default apiClient;
