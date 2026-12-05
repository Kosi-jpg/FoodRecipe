import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../services/supabase";

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [password, setPassword] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.auth.signOut();
          if (error) {
            Alert.alert("Logout failed", error.message);
            return;
          }
          navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
        },
      },
    ]);
  };

  const askDelete = () => {
    Alert.alert(
      "Delete account?",
      "Are you sure? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, continue",
          style: "destructive",
          onPress: () => {
            setPassword("");
            setModalVisible(true);
          },
        },
      ]
    );
  };

  const deleteAccount = async () => {
    if (!password.trim()) {
      Alert.alert("Password required", "Enter your account password.");
      return;
    }

    setDeleting(true);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session?.user?.email) {
        throw new Error("Please log in again before continuing.");
      }

      const { error: passwordError } =
        await supabase.auth.signInWithPassword({
          email: data.session.user.email,
          password,
        });

      if (passwordError) {
        throw new Error("Incorrect password. Please try again.");
      }

      const { error: functionError } =
        await supabase.functions.invoke("delete-account");

      if (functionError) {
        throw new Error(
          "The secure deletion service is not ready or could not complete the request."
        );
      }

      setModalVisible(false);
      await supabase.auth.signOut();
      navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
    } catch (error) {
      Alert.alert("Account deletion failed", error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 16 }}>
            ‹  Back
          </Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Manage your account
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.text }]}>Account</Text>

          <TouchableOpacity style={styles.option} onPress={handleLogout}>
            <View>
              <Text style={[styles.optionTitle, { color: colors.text }]}>Log out</Text>
              <Text style={{ color: colors.muted, marginTop: 5, fontSize: 12 }}>
                Sign out of your account
              </Text>
            </View>
            <Text style={{ color: colors.muted, fontSize: 24 }}>›</Text>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity style={styles.option} onPress={askDelete}>
            <View>
              <Text style={[styles.optionTitle, { color: "#DC2626" }]}>
                Delete account
              </Text>
              <Text style={{ color: colors.muted, marginTop: 5, fontSize: 12 }}>
                Permanently delete your account
              </Text>
            </View>
            <Text style={{ color: "#DC2626", fontSize: 24 }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !deleting && setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Confirm your password
            </Text>
            <Text style={{ color: colors.muted, marginBottom: 16 }}>
              Enter your current password to verify your identity.
            </Text>

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Account password"
              placeholderTextColor={colors.muted}
              secureTextEntry
              autoCapitalize="none"
              editable={!deleting}
              style={[
                styles.input,
                { color: colors.text, borderColor: colors.border },
              ]}
            />

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={deleteAccount}
              disabled={deleting}
            >
              {deleting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.deleteText}>Verify and delete account</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
              disabled={deleting}
            >
              <Text style={{ color: colors.text, fontWeight: "700" }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    ...pageFrame,
    ...pageSpacing,
    maxWidth: 720,
    width: "90%",
  },

  title: { fontSize: 32, fontWeight: "800", marginTop: 28 },
  subtitle: { fontSize: 14, marginTop: 7, marginBottom: 28 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18 },
  heading: { fontSize: 17, fontWeight: "800", marginBottom: 8 },
  option: {
    minHeight: 76,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionTitle: { fontSize: 15, fontWeight: "700" },
  divider: { height: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  modal: { width: "100%", maxWidth: 420, borderRadius: 20, padding: 22 },
  modalTitle: { fontSize: 21, fontWeight: "800", marginBottom: 10 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 14 },
  deleteButton: {
    backgroundColor: "#DC2626",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  deleteText: { color: "#FFFFFF", fontWeight: "800" },
  cancelButton: { alignItems: "center", padding: 14, marginTop: 4 },
});
