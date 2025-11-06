import React, { useState } from 'react';
import { View, TextInput, Text, Alert, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { auth, firestore } from '../firebaseConfig';
import { colors } from '../utils/theme';
import axios from 'axios';
import { launchImageLibrary } from 'react-native-image-picker';
import { encrypt } from '../utils/encryption';


const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dyyvjqfcn/upload';
const UPLOAD_PRESET = 'userpics'; 

const Register = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickImage = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.7 },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          Alert.alert('Image Picker Error', response.errorMessage);
        } else {
          const uri = response.assets[0].uri;
          setImageUri(uri);
        }
      }
    );
  };

  // Upload to Cloudinary
  const uploadImageToCloudinary = async (uri) => {
    if (!uri) return null;
    setUploading(true);

    // Prepare form data
    const formData = new FormData();
    formData.append('file', {
      uri,
      type: 'image/jpeg',
      name: `${name}.jpg`,  // local file name
    });
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('public_id', name); 
    
    try {
      const response = await axios.post(CLOUDINARY_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploading(false);
      return response.data.secure_url; 
    } catch (error) {
      setUploading(false);
      Alert.alert('Upload Error', 'Failed to upload image');
      return null;
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      await user.sendEmailVerification();

      const imageUrl = await uploadImageToCloudinary(imageUri);

      await firestore().collection('users').doc(user.uid).set({
        uid: user.uid,
        name: encrypt(name),
        email: encrypt(email),
        verified: false,
        imageUrl: imageUrl || null,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      

      Alert.alert(
        'Verify Email',
        'A verification link has been sent to your email. Please verify your account before logging in.'
      );

      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Registration Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        uploading ? (
          <Text style={{ color: colors.link }}>Uploading...</Text>
        ) : (
          <Image source={require('../assets/Salaar-seal.jpg')} style={styles.defaultImage} />
        )
      )}

      </TouchableOpacity>

      <TextInput placeholder="Name" placeholderTextColor="#aaa" onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Email" placeholderTextColor="#aaa" onChangeText={setEmail} style={styles.input} autoCapitalize="none" />
      <TextInput placeholder="Password" placeholderTextColor="#aaa" secureTextEntry onChangeText={setPassword} style={styles.input} />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={uploading}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    padding: 20, 
    backgroundColor: colors.background, 
    flex: 1,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    marginVertical: 10,
    padding: 10,
    borderRadius: 5,
    backgroundColor: colors.inputBackground,
    borderColor: colors.border,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.buttonBackground,
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { 
    color: colors.buttonText, 
    fontWeight: 'bold' 
  },
  link: { 
    marginTop: 15, 
    color: colors.link, 
    textAlign: 'center' 
  },
  imagePicker: {
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 75,
    width: 150,
    height: 150,
    backgroundColor: colors.inputBackground,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  defaultImage: {
    width: 100,
    height: 100,
    resizeMode: 'cover',
    borderRadius: 50,
  },
  
});

export default Register;
