import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "customrecipes";
const TITLE_LIMIT = 100;
const DESCRIPTION_LIMIT = 3000;

export default function RecipesFormScreen({ route, navigation }) {
  const { colors } = useTheme();
  const { recipeToEdit, recipeIndex } = route.params || {};

  const initialTitle = recipeToEdit?.title || "";
  const initialImage = recipeToEdit?.image || "";
  const initialDescription = recipeToEdit?.description || "";

  const [title, setTitle] = useState(initialTitle);
  const [image, setImage] = useState(initialImage);
  const [description, setDescription] = useState(initialDescription);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  const savedRef = useRef(false);

  const isDirty =
    title !== initialTitle ||
    image !== initialImage ||
    description !== initialDescription;

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (event) => {
      if (savedRef.current || !isDirty) return;

      event.preventDefault();

      Alert.alert(
        "Discard changes?",
        "You have unsaved changes. Are you sure you want to leave?",
        [
          { text: "Keep editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => navigation.dispatch(event.data.action),
          },
        ]
      );
    });

    return unsubscribe;
  }, [navigation, isDirty]);

  const saveRecipe = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert(
        "Missing information",
        "Please enter a recipe title and description."
      );
      return;
    }

    if (image.trim() && !/^https?:\/\/\S+$/i.test(image.trim())) {
      Alert.alert(
        "Check image URL",
        "Please enter a valid image link beginning with http:// or https://, or leave it empty."
      );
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

      savedRef.current = true;
      navigation.goBack();
    } catch (error) {
      console.error("Could not save recipe:", error);
      Alert.alert(
        "Save failed",
        "Your recipe could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.card,
      color: colors.text,
      borderColor: colors.border,
    },
  ];

  const canSave = title.trim().length > 0 &&
    description.trim().length > 0 &&
    !saving;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <View style={styles.header}>
            <Text style={[styles.heading, { color: colors.text }]}>
              {recipeToEdit ? "Edit Recipe" : "Add a Recipe"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {recipeToEdit
                ? "Update your recipe details below."
                : "Add your own recipe to your personal collection."}
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.text }]}>
                Recipe title *
              </Text>
              <Text style={[styles.counter, { color: colors.muted }]}>
                {title.length}/{TITLE_LIMIT}
              </Text>
            </View>

            <TextInput
              placeholder="e.g. Homemade Chicken Pasta"
              placeholderTextColor={colors.muted}
              value={title}
              onChangeText={setTitle}
              maxLength={TITLE_LIMIT}
              style={inputStyle}
              selectionColor={colors.primary}
              returnKeyType="next"
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>
              Recipe image
            </Text>
            <Text style={[styles.helper, { color: colors.muted }]}>
              Add an image URL. This field is optional.
            </Text>

            <View style={styles.imageInputRow}>
              <TextInput
                placeholder="Paste image URL here"
                placeholderTextColor={colors.muted}
                value={image}
                onChangeText={(value) => {
                  setImage(value);
                  setImageError(false);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[inputStyle, styles.imageInput]}
                selectionColor={colors.primary}
              />

              {image.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setImage("");
                    setImageError(false);
                  }}
                  style={[
                    styles.clearButton,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Text style={[styles.clearButtonText, { color: colors.text }]}>
                    Clear
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {image.trim() && !imageError ? (
              <Image
                source={{ uri: image.trim() }}
                style={styles.image}
                resizeMode="cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <View
                style={[
                  styles.imagePlaceholder,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={styles.imageIcon}>
                  {imageError ? "!" : "▧"}
                </Text>
                <Text style={[styles.placeholderText, { color: colors.muted }]}>
                  {imageError
                    ? "Image couldn't load. Check the URL or try another."
                    : "Your image preview will appear here"}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.text }]}>
                Description and instructions *
              </Text>
              <Text style={[styles.counter, { color: colors.muted }]}>
                {description.length}/{DESCRIPTION_LIMIT}
              </Text>
            </View>

            <Text style={[styles.helper, { color: colors.muted }]}>
              Include the ingredients and explain how to prepare the recipe.
            </Text>

            <TextInput
              placeholder="Write your recipe and cooking instructions..."
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={DESCRIPTION_LIMIT}
              textAlignVertical="top"
              style={[inputStyle, styles.descriptionInput]}
              selectionColor={colors.primary}
            />
          </View>

          <TouchableOpacity
            onPress={saveRecipe}
            disabled={!canSave}
            activeOpacity={0.85}
            style={[
              styles.saveButton,
              {
                backgroundColor: colors.primary,
                opacity: canSave ? 1 : 0.45,
              },
            ]}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>
                {recipeToEdit ? "Save Changes" : "Save Recipe"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            disabled={saving}
            style={styles.cancelButton}
          >
            <Text style={[styles.cancelButtonText, { color: colors.muted }]}>
              Cancel
            </Text>
          </TouchableOpacity>

          <Text style={[styles.footerHint, { color: colors.muted }]}>
            * Required fields
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    ...pageSpacing,
  },

  form: {
    width: "100%",
    maxWidth: 780,
    alignSelf: "center",
  },
  header: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 7,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  section: {
    marginBottom: 21,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 7,
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
  },
  counter: {
    fontSize: 12,
  },
  helper: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 15,
  },
  imageInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  imageInput: {
    flex: 1,
    minWidth: 0,
  },
  clearButton: {
    paddingHorizontal: 13,
    paddingVertical: 14,
    borderRadius: 10,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  image: {
    width: "100%",
    height: 210,
    borderRadius: 12,
    marginTop: 12,
    backgroundColor: "#E7E5E4",
  },
  imagePlaceholder: {
    minHeight: 145,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    marginTop: 12,
  },
  imageIcon: {
    fontSize: 30,
    color: "#D97706",
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 13,
    textAlign: "center",
  },
  descriptionInput: {
    height: 190,
    paddingTop: 14,
    lineHeight: 22,
  },
  saveButton: {
    minHeight: 52,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    marginTop: 5,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  cancelButton: {
    padding: 15,
    alignItems: "center",
    marginTop: 4,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  footerHint: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 5,
  },
});
