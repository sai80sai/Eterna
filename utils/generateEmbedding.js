import axios from 'axios';

const COHERE_API_KEY = '9vFlFz8ebkpevd4k4HjRwlViCD6xu6yz0a1zF6lI'; 

export const getEmbedding = async (text) => {
  try {
    const response = await axios.post(
      'https://api.cohere.ai/v1/embed',
      {
        texts: [text],
        model: 'embed-english-v3.0',
        input_type: 'search_document',  // Added as per your curl
      },
      {
        headers: {
          Authorization: `Bearer ${COHERE_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.embeddings[0];
  } catch (err) {
    console.error('❌ Cohere Error:', err.response?.data || err.message);
    return null;
  }
};
