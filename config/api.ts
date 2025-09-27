// API Configuration
export const API_URL = 'http://172.16.0.9:8000/api';

// Helper function to build API endpoints
export const buildApiEndpoint = (endpoint: string): string => {
  return `${API_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
};