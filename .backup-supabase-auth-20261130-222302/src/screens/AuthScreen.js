import { useTheme } from "../context/ThemeContext";
import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
  ScrollView
} from "react-native";
import * as SecureStore from "expo-secure-store";

const ACCOUNT_KEY = "foodie_account";
const SESSION_KEY = "foodie_session";

export default function AuthScreen({ navigation }) {
  const { isDark, colors, toggleTheme } = useTheme();
  const [isSignup, setIsSignup] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("👨‍🍳");
  const [loading, setLoading] = useState(false);

  const enterHome = (profile) => {
    navigation.reset({
      index: 0,
      routes: [{ name: "Home", params: { profile } }],
    });
  };

  const handleSubmit = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password || (isSignup && !name.trim())) {
      Alert.alert("Missing information", "Please complete all required fields.");
      return;
    }

    if (!cleanEmail.includes("@")) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Password too short", "Use at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const savedAccount = await SecureStore.getItemAsync(ACCOUNT_KEY);
      const account = savedAccount ? JSON.parse(savedAccount) : null;

      if (isSignup) {
        if (account && account.email === cleanEmail) {
          Alert.alert("Account exists", "Please log in instead.");
          setIsSignup(false);
          return;
        }

        const newAccount = {
          name: name.trim(),
          email: cleanEmail,
          password,
          avatar,
        };

        await SecureStore.setItemAsync(ACCOUNT_KEY, JSON.stringify(newAccount));

        const profile = {
          name: newAccount.name,
          email: newAccount.email,
          avatar: newAccount.avatar,
        };

        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(profile));
        enterHome(profile);
      } else {
        if (!account || account.email !== cleanEmail || account.password !== password) {
          Alert.alert("Login failed", "Check your email and password.");
          return;
        }

        const profile = {
          name: account.name,
          email: account.email,
          avatar: account.avatar,
        };

        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(profile));
        enterHome(profile);
      }
    } catch (error) {
      Alert.alert("Something went wrong", "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🍲</Text>
        <Text style={[styles.title, { color: colors.text }]}>Foodie</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          {isSignup ? "Create your account" : "Welcome back"}
        </Text>

        {isSignup && (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Your name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your display name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <Text style={[styles.label, { color: colors.text }]}>Choose your chef avatar</Text>
            <View style={styles.avatarRow}>
              {["👨‍🍳", "👩‍🍳"].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.avatarChoice, avatar === item && styles.selectedAvatar]}
                  onPress={() => setAvatar(item)}
                >
                  <Text style={styles.avatarText}>{item}</Text>
                  <Text style={styles.avatarCaption}>
                    {item === "👨‍🍳" ? "Chef 1" : "Chef 2"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.label, { color: colors.text }]}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={[styles.label, { color: colors.text }]}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="At least 6 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Please wait..." : isSignup ? "Create account" : "Log in"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsSignup(!isSignup)}>
          <Text style={styles.switchText}>
            {isSignup
              ? "Already have an account? Log in"
              : "New to Foodie? Create an account"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          Demo version: your account is stored securely on this device only.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF9ED" },
  content: { flexGrow: 1, justifyContent: "center", padding: 26 },
  logo: { fontSize: 55, textAlign: "center" },
  title: { fontSize: 38, fontWeight: "bold", color: "#D97706", textAlign: "center" },
  subtitle: { fontSize: 17, color: "#666", textAlign: "center", marginBottom: 28 },
  label: { fontSize: 14, fontWeight: "600", color: "#444", marginBottom: 7, marginTop: 12 },
  input: {
    backgroundColor: "#FFF", borderWidth: 1, borderColor: "#E5D7C2",
    borderRadius: 12, padding: 14, fontSize: 16,
  },
  avatarRow: { flexDirection: "row", gap: 14, marginBottom: 8 },
  avatarChoice: {
    flex: 1, alignItems: "center", padding: 12,
    backgroundColor: "#FFF", borderRadius: 12, borderWidth: 1, borderColor: "#E5D7C2",
  },
  selectedAvatar: { borderColor: "#D97706", borderWidth: 2, backgroundColor: "#FFF1D6" },
  avatarText: { fontSize: 34 },
  avatarCaption: { marginTop: 4, color: "#555" },
  primaryButton: {
    backgroundColor: "#D97706", padding: 16, borderRadius: 12,
    alignItems: "center", marginTop: 25,
  },
  primaryButtonText: { color: "#FFF", fontSize: 17, fontWeight: "bold" },
  switchText: { color: "#B45309", textAlign: "center", marginTop: 22, fontWeight: "600" },
  note: { color: "#888", textAlign: "center", fontSize: 11, marginTop: 24 },
});
