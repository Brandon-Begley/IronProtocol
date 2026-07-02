import React, { useState } from 'react';
import { Alert, StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../redux/store';
import { setUser } from '../redux/userSlice';
import { createId } from '../utils/id';
import { colors, radii, shadows } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

export function LoginScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const resetForm = () => setFormData({ name: '', email: '', password: '', confirmPassword: '' });

  const handleSubmit = () => {
    if (!formData.email || !formData.password) {
      Alert.alert('Missing information', 'Please fill in all fields.');
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    if (!isLogin && !formData.name) {
      Alert.alert('Missing name', 'Please enter your name.');
      return;
    }

    dispatch(setUser({
      id: createId('user'),
      name: formData.name || formData.email.split('@')[0],
      email: formData.email,
      isAuthenticated: true,
    }));
    navigation.navigate('Home');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity
        accessibilityLabel="Back to dashboard"
        style={styles.backButton}
        onPress={() => navigation.navigate('Home')}
      >
        <MaterialIcons name="arrow-back" size={20} color={colors.text} />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.brandBlock}>
        <View style={styles.logoMark}>
          <MaterialIcons name="science" size={34} color={colors.cyan} />
        </View>
        <Text style={styles.appTitle}>Iron Protocol</Text>
        <Text style={styles.subtitle}>
          Keep using IronProtocol locally, or add an optional account profile for your saved tracking workspace.
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, isLogin && styles.tabActive]}
            onPress={() => {
              setIsLogin(true);
              resetForm();
            }}
          >
            <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, !isLogin && styles.tabActive]}
            onPress={() => {
              setIsLogin(false);
              resetForm();
            }}
          >
            <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Full name"
            value={formData.name}
            onChangeText={(name) => setFormData({ ...formData, name })}
            placeholderTextColor={colors.textSubtle}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={formData.email}
          onChangeText={(email) => setFormData({ ...formData, email })}
          keyboardType="email-address"
          placeholderTextColor={colors.textSubtle}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={formData.password}
          onChangeText={(password) => setFormData({ ...formData, password })}
          secureTextEntry
          placeholderTextColor={colors.textSubtle}
        />

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            value={formData.confirmPassword}
            onChangeText={(confirmPassword) => setFormData({ ...formData, confirmPassword })}
            secureTextEntry
            placeholderTextColor={colors.textSubtle}
          />
        )}

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>{isLogin ? 'Continue to Account' : 'Create Optional Account'}</Text>
        </TouchableOpacity>

        <Text style={styles.demoText}>
          Account setup is optional. It can help preserve protocols and tracking history on this device; cloud sync is not enabled.
        </Text>
      </View>

      <View style={styles.signalRow}>
        <View style={styles.signalCard}>
          <MaterialIcons name="local-hospital" size={20} color={colors.blueBright} />
          <Text style={styles.signalLabel}>Protocols</Text>
        </View>
        <View style={styles.signalCard}>
          <MaterialIcons name="history" size={20} color={colors.teal} />
          <Text style={styles.signalLabel}>Dose Logs</Text>
        </View>
        <View style={styles.signalCard}>
          <MaterialIcons name="calculate" size={20} color={colors.amber} />
          <Text style={styles.signalLabel}>Calculator</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  appTitle: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 38,
    marginTop: 16,
    textAlign: 'center',
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    marginBottom: 18,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  backButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.blue,
    borderRadius: radii.control,
    marginTop: 10,
    paddingVertical: 14,
  },
  buttonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    justifyContent: 'center',
    minHeight: '100%',
    padding: 20,
    paddingVertical: 42,
  },
  demoText: {
    color: colors.textSubtle,
    fontSize: 12,
    marginTop: 14,
    textAlign: 'center',
  },
  formContainer: {
    ...shadows.card,
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    marginBottom: 18,
    padding: 18,
  },
  input: {
    backgroundColor: colors.black,
    borderColor: colors.border,
    borderRadius: radii.control,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderColor: colors.borderStrong,
    borderRadius: 30,
    borderWidth: 1,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  signalCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    paddingVertical: 14,
  },
  signalLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  signalRow: {
    flexDirection: 'row',
    gap: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 320,
    textAlign: 'center',
  },
  tab: {
    alignItems: 'center',
    borderBottomColor: 'transparent',
    borderBottomWidth: 2,
    flex: 1,
    paddingVertical: 12,
  },
  tabActive: {
    borderBottomColor: colors.cyan,
  },
  tabText: {
    color: colors.textSubtle,
    fontSize: 15,
    fontWeight: '800',
  },
  tabTextActive: {
    color: colors.text,
  },
  tabs: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    marginBottom: 18,
  },
});
