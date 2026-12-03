
import axios from "axios";

// Backend API URL
// Do not set Content-Type globally.
// Axios will automatically handle JSON and FormData.
const api = axios.create({
  baseURL: "http://localhost:3000/api"
});

// Automatically attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pulseworksToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Common API request function
export async function apiRequest(endpoint, options = {}) {
  try {
    const { body, ...config } = options;

    const requestConfig = {
      url: endpoint,
      ...config
    };

    if (body !== undefined) {

      // Image upload using FormData
      if (body instanceof FormData) {
        requestConfig.data = body;

        // Remove any manually assigned content type.
        // Browser/Axios will add multipart boundary.
        requestConfig.headers = {
          ...config.headers
        };

        delete requestConfig.headers["Content-Type"];
        delete requestConfig.headers["content-type"];

      } else {

        // Normal JSON request
        requestConfig.data =
          typeof body === "string"
            ? JSON.parse(body)
            : body;
      }
    }

    const response = await api(requestConfig);

    return response.data;

  } catch (error) {

    console.log(
      "API Error:",
      error.response?.data || error.message
    );

    const errorMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    throw new Error(errorMessage);
  }
}

export default api;
