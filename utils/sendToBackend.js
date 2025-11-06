import axios from 'axios';

const BACKEND_URL = 'https://backend-k3o3.onrender.com';

export const sendToBackend = async (id, text, vector) => {
  try {
    const res = await axios.post(`${BACKEND_URL}/save-vector`, {
      id,
      text,
      vector
    });
    return res.data;
  } catch (err) {
    console.error('Backend Error:', err.message);
    return null;
  }
};
