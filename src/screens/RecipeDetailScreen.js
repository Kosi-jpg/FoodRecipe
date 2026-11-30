import { useTheme } from "../context/ThemeContext";
import React from "react";
import {
  View, Text, ScrollView, TouchableOpacity, Image, StyleSheet
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp
} from "react-native-responsive-screen";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { toggleFavorite } from "../redux/favoritesSlice";

const recipeKey = (item) =>
  String(item?.idFood ?? item?.id ?? item?.recipeId ?? item?.title ?? "");


function getSteps(instructions) {
  if (Array.isArray(instructions)) {
    return instructions.map(step => String(step).trim()).filter(Boolean);
  }

  if (!instructions) return [];

  const text = String(instructions)
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

  // Handle recipes that already contain numbered instructions.
  const numberedParts = text.split(/\n\s*(?=\d{1,2}\s*[\.\)]\s*)/);

  if (numberedParts.length > 1) {
    return numberedParts
      .map(step => step.replace(/^\s*\d{1,2}\s*[\.\)]\s*/, "").trim())
      .filter(step => step.length > 0 && !/^\d+$/.test(step));
  }

  // Handle instructions written on separate lines or paragraphs.
  let lines = text
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

  // Remove standalone step numbers.
  lines = lines.filter(line => !/^\d{1,2}\s*[\.\)]?$/.test(line));

  if (lines.length > 1) {
    return lines.map(line => line.replace(/^\d{1,2}\s*[\.\)]\s*/, ""));
  }

  // If the recipe is one long paragraph, split it into readable sentences.
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return (sentences || [text])
    .map(step => step.trim())
    .filter(Boolean);
}


const formatTime = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  const text = String(value).trim();
  return /\b(min|mins|minute|minutes|hour|hours)\b/i.test(text)
    ? text
    : `${text} min`;
};

export default function RecipeDetailScreen({ route }) {
  const { isDark, colors, toggleTheme } = useTheme();
  const recipe = route.params || {};
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const favorites = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );
  const isFavourite = favorites.some(
    (item) => recipeKey(item) === recipeKey(recipe)
  );

  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const instructions = recipe.recipeInstructions || recipe.description || recipe.cookingDescription || "";
  const steps = getSteps(instructions);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollContent}>
      <View style={styles.imageContainer}>
        {recipe.recipeImage ? (
          <Image source={{ uri: recipe.recipeImage }} style={styles.recipeImage} />
        ) : (
          <View style={styles.imagePlaceholder}><Text>No recipe image</Text></View>
        )}
      </View>

      <View style={styles.topButtonsContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.actionButton}>
          <Text style={styles.actionText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => dispatch(toggleFavorite(recipe))} style={styles.actionButton}>
          <Text style={styles.favoriteText}>{isFavourite ? "♥" : "♡"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.recipeTitle}>{recipe.recipeName || recipe.title || "Untitled recipe"}</Text>
        <Text style={styles.recipeCategory}>
          {recipe.recipeCategory || recipe.category || "Recipe"}
          {recipe.recipeOrigin ? ` • ${recipe.recipeOrigin}` : ""}
        </Text>

        <View style={styles.infoGrid}>
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.infoValue}>{recipe.prepTime != null ? `${formatTime(recipe.prepTime)}` : "—"}</Text>
            <Text style={styles.infoLabel}>Prep time</Text>
          </View>
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.infoValue}>{recipe.cookingTime != null ? `${formatTime(recipe.cookTime ?? recipe.cookingTime)} min` : "—"}</Text>
            <Text style={styles.infoLabel}>Cook time</Text>
          </View>
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.infoValue}>{recipe.servings || "—"}</Text>
            <Text style={styles.infoLabel}>Servings</Text>
          </View>
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={styles.infoValue}>{recipe.difficulty || "—"}</Text>
            <Text style={styles.infoLabel}>Difficulty</Text>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ingredients</Text>
          {ingredients.length ? ingredients.map((item, index) => (
            <View key={`${item.ingredientName || item.name || "ingredient"}-${index}`} style={styles.ingredientItem}>
              <Text style={styles.ingredientText}>
                • {item.ingredientName || item.name || "Ingredient"}
                {item.measure ? ` — ${item.measure}` : item.quantity ? ` — ${item.quantity}` : ""}
              </Text>
            </View>
          )) : <Text style={styles.bodyText}>No ingredients listed.</Text>}
        </View>

        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Step-by-step instructions</Text>
          {steps.length ? steps.map((step, index) => (
            <View key={`step-${index}`} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          )) : <Text style={styles.bodyText}>No instructions available yet.</Text>}
        </View>

        <Text style={styles.safetyNote}>
          Kitchen safety: Ask an adult to help with knives, hot pans, boiling water and ovens.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContent: { paddingBottom: 35 },
  imageContainer: { alignItems: "center" },
  recipeImage: { width: wp(98), height: hp(32), borderRadius: 20, marginTop: 4 },
  imagePlaceholder: {
    width: wp(98), height: hp(25), backgroundColor: "#F3F4F6",
    alignItems: "center", justifyContent: "center", marginTop: 4, borderRadius: 20
  },
  topButtonsContainer: {
    position: "absolute", top: hp(4), width: "100%",
    flexDirection: "row", justifyContent: "space-between", paddingHorizontal: wp(5)
  },
  actionButton: { backgroundColor: "#FFFFFF", paddingVertical: 9, paddingHorizontal: 14, borderRadius: 20 },
  actionText: { color: "#333333", fontWeight: "600" },
  favoriteText: { color: "#E11D48", fontSize: 20 },
  contentContainer: { paddingHorizontal: wp(5), paddingTop: hp(3) },
  recipeTitle: { fontSize: hp(3), fontWeight: "bold", color: "#374151" },
  recipeCategory: { fontSize: hp(1.8), color: "#9CA3AF", marginTop: 6, marginBottom: hp(2) },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: hp(1) },
  infoCard: {
    width: "48%", backgroundColor: "#F0F7F0", padding: 13,
    borderRadius: 12, alignItems: "center"
  },
  infoValue: { color: "#1B5E20", fontSize: 17, fontWeight: "bold" },
  infoLabel: { color: "#64748B", fontSize: 12, marginTop: 4 },
  sectionContainer: { marginTop: hp(2) },
  sectionTitle: { fontSize: hp(2.5), fontWeight: "bold", color: "#374151", marginBottom: 12 },
  ingredientItem: { backgroundColor: "#FFF9E1", padding: 11, borderRadius: 8, marginBottom: 8 },
  ingredientText: { fontSize: hp(1.8), color: "#374151" },
  stepRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 14 },
  stepNumber: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: "#2E7D32",
    alignItems: "center", justifyContent: "center", marginRight: 10
  },
  stepNumberText: { color: "#FFFFFF", fontWeight: "bold" },
  stepText: { flex: 1, color: "#4B5563", fontSize: hp(1.8), lineHeight: hp(2.8) },
  bodyText: { fontSize: hp(1.8), color: "#4B5563", lineHeight: hp(2.8) },
  safetyNote: {
    marginTop: 24, padding: 12, borderRadius: 10,
    backgroundColor: "#FFF7ED", color: "#9A3412", lineHeight: 21
  }
});
