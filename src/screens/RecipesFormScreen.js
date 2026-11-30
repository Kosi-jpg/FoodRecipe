import { useTheme } from "../context/ThemeContext";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const STORAGE_KEY = "customrecipes";

export default function RecipesFormScreen({ route, navigation }) {
  const { isDark, colors, toggleTheme } = useTheme();
  const { recipeToEdit, recipeIndex } = route.params || {};

  const [title, setTitle] = useState(recipeToEdit?.title || "");
  const [image, setImage] = useState(recipeToEdit?.image || "");
  const [description, setDescription] = useState(
    recipeToEdit?.description || ""
  );
  const [saving, setSaving] = useState(false);

  const saverecipe = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Missing information", "Please enter a title and description.");
      return;
    }

    try {
      setSaving(true);

      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const recipes = stored ? JSON.parse(stored) : [];

      const updatedRecipe = {
        id: recipeToEdit?.id || String(Date.now()),
        title: title.trim(),
        image: image.trim(),
        description: description.trim(),
        custom: true,
      };

      if (
        recipeToEdit &&
        Number.isInteger(recipeIndex) &&
        recipeIndex >= 0 &&
        recipeIndex < recipes.length
      ) {
        recipes[recipeIndex] = updatedRecipe;
      } else {
        recipes.push(updatedRecipe);
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
      navigation.goBack();
    } catch (error) {
      console.error("Could not save recipe:", error);
      Alert.alert("Save failed", "Your recipe could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>
        {recipeToEdit ? "Edit Recipe" : "Add a Recipe"}
      </Text>

      <TextInput
        placeholder="Recipe title"
        value={title}
        onChangeText={setTitle}
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}
      />

      <TextInput
        placeholder="Image URL (optional)"
        value={image}
        onChangeText={setImage}
        autoCapitalize="none"
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}
      />

      {image.trim() ? (
        <Image
          source={{ uri: image.trim() }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.placeholderText, { color: colors.text }]}>Image preview will appear here</Text>
        </View>
      )}

      <TextInput
        placeholder="Recipe description and instructions"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={6}
        style={[styles.input, styles.descriptionInput]}
      />

      <TouchableOpacity
        onPress={saverecipe}
        disabled={saving}
        style={styles.saveButton}
      >
        <Text style={styles.saveButtonText}>
          {saving ? "Saving..." : "Save Recipe"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.cancelButton}
      >
        <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: wp(5),
    backgroundColor: "#FFFFFF",
  },
  heading: {
    fontSize: hp(3),
    fontWeight: "bold",
    color: "#374151",
    marginBottom: hp(2),
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    marginVertical: hp(1),
    fontSize: hp(1.8),
  },
  image: {
    width: "100%",
    height: hp(22),
    borderRadius: 10,
    marginVertical: hp(1),
  },
  imagePlaceholder: {
    height: hp(18),
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: hp(1),
  },
  placeholderText: {
    color: "#6B7280",
  },
  descriptionInput: {
    height: hp(22),
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#4F75FF",
    padding: 14,
    alignItems: "center",
    borderRadius: 8,
    marginTop: hp(2),
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cancelButton: {
    padding: 14,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#4B5563",
  },
});
