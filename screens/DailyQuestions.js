import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { auth, firestore } from '../firebaseConfig';
import { colors } from '../utils/theme';
import { getTodayISTDate } from '../utils/dateUtils';

const DailyQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const userId = auth().currentUser?.uid;

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!userId) return;

      try {
        const userDoc = await firestore().collection('Users').doc(userId).get();
        const lastAnswered = userDoc.exists ? userDoc.data()?.lastAnsweredDate : null;
        const today = getTodayISTDate();

        if (lastAnswered === today) {
          setQuestions([]);
          setLoading(false);
          return;
        }

        const snapshot = await firestore().collection('Daily').limit(1).get();
        if (!snapshot.empty) {
          const allQuestions = snapshot.docs[0].data()?.Questions || [];
          const shuffled = allQuestions.sort(() => 0.5 - Math.random());
          setQuestions(shuffled.slice(0, 2));
        } else {
          Alert.alert('Error', 'No questions found in Firestore.');
        }

        setLoading(false);
      } catch (error) {
        console.error('Fetch Questions Error:', error.message);
        Alert.alert('Error', 'Failed to fetch questions.');
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [userId]);

  const handleSubmit = async () => {
    try {
      if (!answer.trim()) {
        Alert.alert('Error', 'Please enter your answer.');
        return;
      }

      if (!userId) {
        Alert.alert('Error', 'User not logged in.');
        return;
      }

      const embeddingRes = await axios.post(
        'https://api.cohere.ai/v1/embed',
        {
          texts: [answer],
          model: 'embed-english-v3.0',
          input_type: 'search_document',
        },
        {
          headers: {
            Authorization: `Bearer 9vFlFz8ebkpevd4k4HjRwlViCD6xu6yz0a1zF6lI`,
            'Content-Type': 'application/json',
          },
        }
      );

      const vector = embeddingRes.data.embeddings[0];

      await axios.post('https://backend-k3o3.onrender.com/save-vector', {
        id: Date.now().toString(),
        text: answer,
        vector,
        userId,
      });

      setAnswer('');

      if (currentIndex === 1) {
        await firestore().collection('Users').doc(userId).set(
          { lastAnsweredDate: getTodayISTDate() },
          { merge: true }
        );
        Alert.alert('Success', 'All questions answered for today!');
      }

      setCurrentIndex((prev) => prev + 1);
    } catch (error) {
      console.error('Submit error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to save answer.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (questions.length === 0 || currentIndex >= questions.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.doneText}>✅ You’ve completed today’s questions.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{questions[currentIndex]}</Text>
      <TextInput
        style={styles.input}
        placeholder="Type your answer..."
        placeholderTextColor={colors.link}
        value={answer}
        onChangeText={setAnswer}
      />
      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

export default DailyQuestions;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  question: {
    fontSize: 22,
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.inputBackground,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
  },
  button: {
    backgroundColor: colors.buttonBackground,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  doneText: {
    fontSize: 20,
    color: colors.link,
    textAlign: 'center',
  },
});
