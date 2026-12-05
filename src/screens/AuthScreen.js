import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../services/supabase";

export default function AuthScreen({ navigation }) {
  const { colors } = useTheme();

  const [isSignup, setIsSignup] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("👨‍🍳");
  const [loading, setLoading] = useState(false);
  const [showResend, setShowResend] = useState(false);

  const enterHome = (user) => {
    const metadata = user.user_metadata || {};
    const profile = {
      id: user.id,
      name: metadata.display_name || metadata.name || "Chef",
      email: user.email,
      avatar: metadata.avatar || "👨‍🍳",
    };

    navigation.reset({
      index: 0,
      routes: [{ name: "Home", params: { profile } }],
    });
  };

  const handleResendVerification = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      Alert.alert("Email required", "Enter the email address you used to sign up.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
        options: {
          emailRedirectTo: "https://food-recipe-seven-bice.vercel.app/",
        },
      });

      if (error) throw error;

      Alert.alert(
        "Verification email requested",
        "If your account needs verification, Supabase will send a new email. Check your inbox and spam folder."
      );
    } catch (error) {
      Alert.alert("Could not resend email", error.message || "Please try again later.");
    } finally {
      setLoading(false);
    }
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
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: "https://food-recipe-seven-bice.vercel.app/",
            data: {
              display_name: name.trim(),
              avatar,
            },
          },
        });

        if (error) throw error;

        if (data.session && data.user) {
          enterHome(data.user);
        } else {
          Alert.alert(
            "Check your email",
            "Your account was created. Confirm your email, then return here and log in."
          );
          setIsSignup(false);
          setShowResend(true);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        if (data.user) {
          enterHome(data.user);
        }
      }
    } catch (error) {
      const isUnverified =
        error.code === "email_not_confirmed" ||
        /email not confirmed/i.test(error.message || "");

      if (!isSignup && isUnverified) {
        setShowResend(true);
        Alert.alert(
          "Verify your email first",
          "Your account exists, but your email address has not been verified yet. Please verify it before logging in. You can request another verification email below."
        );
      } else {
        Alert.alert(
          isSignup ? "Signup failed" : "Login failed",
          error.message || "Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>🍲</Text>

        <Text style={[styles.title, { color: colors.text }]}>Foodie</Text>

        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {isSignup ? "Create your account" : "Welcome back"}
        </Text>

        {isSignup && (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Your name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Enter your display name"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <Text style={[styles.label, { color: colors.text }]}>
              Choose your chef avatar
            </Text>

            <View style={styles.avatarRow}>
              {["👨‍🍳", "👩‍🍳"].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.avatarChoice,
                    {
                      backgroundColor: colors.card,
                      borderColor: avatar === item ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setAvatar(item)}
                >
                  <Text style={styles.avatarText}>{item}</Text>
                  <Text style={[styles.avatarCaption, { color: colors.text }]}>
                    {item === "👨‍🍳" ? "Chef 1" : "Chef 2"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.label, { color: colors.text }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="you@example.com"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={[styles.label, { color: colors.text }]}>Password</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="At least 6 characters"
          placeholderTextColor={colors.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.primaryButton, { opacity: loading ? 0.7 : 1 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {isSignup ? "Create account" : "Log in"}
            </Text>
          )}
        </TouchableOpacity>

        {showResend && !isSignup && (
          <TouchableOpacity
            onPress={handleResendVerification}
            disabled={loading}
            style={[styles.resendButton, { borderColor: colors.primary }]}
          >
            <Text style={[styles.resendText, { color: colors.primary }]}>
              Resend verification email
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => setIsSignup(!isSignup)}
          disabled={loading}
        >
          <Text style={[styles.switchText, { color: colors.primary }]}>
            {isSignup
              ? "Already have an account? Log in"
              : "New to Foodie? Create an account"}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.note, { color: colors.muted }]}>
          Your account is securely managed by Supabase.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    ...pageSpacing,
  },

  logo: { fontSize: 55, textAlign: "center" },
  title: { fontSize: 38, fontWeight: "bold", textAlign: "center" },
  subtitle: { fontSize: 17, textAlign: "center", marginBottom: 28 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 7, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  avatarRow: { flexDirection: "row", gap: 14, marginBottom: 8 },
  avatarChoice: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  avatarText: { fontSize: 34 },
  avatarCaption: { marginTop: 4 },
  primaryButton: {
    backgroundColor: "#D97706",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
    minHeight: 54,
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "bold" },
  resendButton: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    alignItems: "center",
    marginTop: 14,
  },
  resendText: { fontSize: 15, fontWeight: "600" },
  switchText: { textAlign: "center", marginTop: 22, fontWeight: "600" },
  note: { textAlign: "center", fontSize: 11, marginTop: 24 },
});
