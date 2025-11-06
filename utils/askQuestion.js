import axios from 'axios';

const BACKEND_URL = 'https://backend-k3o3.onrender.com'; // 🔁 Replace with your PC IP

export const askQuestion = async (query, userId) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/search-and-answer`, {
      query,
      userId,
    });

    return response.data.answer;
  } catch (error) {
    console.error('Ask Error:', error.response?.data || error.message);
    return null;
  }
};
