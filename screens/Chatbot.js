import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import auth from '@react-native-firebase/auth';
import { askQuestion } from '../utils/askQuestion';
import { colors } from '../utils/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const Chatbot = () => {
  const [query, setQuery] = useState('');
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;

    setLoading(true);
    const questionText = query;
    setQuery('');

    try {
      const userId = auth().currentUser.uid;
      const answer = await askQuestion(questionText, userId);
      const chatEntry = {
        question: questionText,
        answer: answer || 'Sorry, I could not generate a response.',
      };
      setChat((prev) => [chatEntry, ...prev]);
    } catch (err) {
      const errorEntry = {
        question: questionText,
        answer: 'Error occurred while fetching answer.',
      };
      setChat((prev) => [errorEntry, ...prev]);
    }

    setLoading(false);
  };

  const renderItem = ({ item }) => (
    <View style={styles.messageBlock}>
      <View style={styles.userBubble}>
        <Text style={styles.messageText}>{item.question}</Text>
      </View>
      <View style={styles.botBubble}>
        <Text style={styles.messageText}>{item.answer}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <FlatList
          data={chat}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.chatContainer}
          inverted
        />

        {loading && (
          <ActivityIndicator
            size="large"
            color={colors.text}
            style={{ marginBottom: 10 }}
          />
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask something..."
            placeholderTextColor={colors.link}
            value={query}
            onChangeText={setQuery}
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleAsk}>
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Chatbot;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  chatContainer: {
    padding: 16,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#444',
    padding: 10,
    backgroundColor: colors.background,
  },
  messageBlock: {
    marginBottom: 16,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#4e9efc',
    padding: 12,
    borderRadius: 12,
    marginBottom: 6,
    maxWidth: '80%',
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#333333',
    padding: 12,
    borderRadius: 12,
    maxWidth: '80%',
  },
  messageText: {
    color: '#ffffff',
    fontSize: 16,
  },
  input: {
    flex: 1,
    backgroundColor: colors.inputBackground,
    color: colors.text,
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 16,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: '#4e9efc',
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
