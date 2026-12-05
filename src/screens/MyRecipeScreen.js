import { pageSpacing, pageFrame } from "../styles/layout";
import React, { useCallback, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, ActivityIndicator, Alert, useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "customrecipes";

export default function MyRecipeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = width >= 1100 ? 3 : width >= 700 ? 2 : 1;

  const fetchrecipes = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      setRecipes(stored ? JSON.parse(stored) : []);
    } catch (error) {
      console.error("Could not load recipes:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchrecipes();
    }, [fetchrecipes])
  );

  const handleAddrecipe = () => navigation.navigate("RecipesFormScreen");

  const handlerecipeClick = (recipe) =>
    navigation.navigate("CustomRecipesScreen", { recipe });

  const deleterecipe = (index) => {
    Alert.alert("Delete recipe", "Are you sure you want to delete this recipe?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const updated = [...recipes];
            updated.splice(index, 1);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setRecipes(updated);
          } catch (error) {
            console.error("Could not delete recipe:", error);
            Alert.alert("Delete failed", "Please try again.");
          }
        },
      },
    ]);
  };

  const editrecipe = (recipe, index) =>
    navigation.navigate("RecipesFormScreen", {
      recipeToEdit: recipe,
      recipeIndex: index,
    });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>

        {/* BACK BUTTON */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, { borderColor: colors.border }]}
          >
            <Text style={{ color: colors.text, fontWeight: "600" }}>
              ← Back
            </Text>
          </TouchableOpacity>
        </View>

        {/* PAGE TITLE */}
        <View style={styles.headingContainer}>
          <Text style={[styles.heading, { color: colors.text }]}>
            My Recipes
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Your personal collection of recipes.
          </Text>
        </View>
        {/* RECIPE CONTENT */}
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : recipes.length === 0 ? (
          <View style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 45,
          }}>
            <View style={{
              width: "100%",
              maxWidth: 560,
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 24,
              paddingVertical: 42,
              paddingHorizontal: 28,
              alignItems: "center",
              shadowColor: "#000",
              shadowOpacity: 0.06,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 6 },
              elevation: 3,
            }}>
              <View style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 22,
              }}>
                <Text style={{ fontSize: 52 }}>🍲</Text>
              </View>

              <Text style={{
                color: colors.primary,
                fontSize: 12,
                fontWeight: "800",
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 10,
              }}>
                YOUR PERSONAL COOKBOOK
              </Text>

              <Text style={{
                color: colors.text,
                fontSize: 25,
                fontWeight: "800",
                textAlign: "center",
                marginBottom: 10,
              }}>
                Let's add something delicious
              </Text>

              <Text style={{
                color: colors.muted,
                fontSize: 15,
                lineHeight: 23,
                textAlign: "center",
                maxWidth: 390,
                marginBottom: 28,
              }}>
                Your recipe collection starts here. Save your favourite meals
                and keep all your cooking ideas in one place.
              </Text>

              <TouchableOpacity
                onPress={handleAddrecipe}
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 16,
                  paddingHorizontal: 34,
                  borderRadius: 14,
                  minWidth: 210,
                  alignItems: "center",
                }}
              >
                <Text style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "800",
                }}>
                  + Add Your First Recipe
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
          <View style={{ alignItems: "center", marginBottom: 22 }}>
            <TouchableOpacity
              onPress={handleAddrecipe}
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 13,
                paddingHorizontal: 26,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 14 }}>
                + Add Another Recipe
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.grid}>
            {recipes.map((recipe, index) => (
              <View
                key={recipe.id || index}
                style={[
                  styles.recipeCard,
                  {
                    width: columns === 1 ? "100%" : `${100 / columns - 2}%`,
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity onPress={() => handlerecipeClick(recipe)}>
                  {recipe.image ? (
                    <Image
                      source={{ uri: recipe.image }}
                      style={styles.recipeImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={{ fontSize: 35 }}>🍽️</Text>
                    </View>
                  )}

                  <View style={styles.cardContent}>
                    <Text style={[styles.recipeTitle, { color: colors.text }]}>
                      {recipe.title}
                    </Text>
                    <Text
                      style={[styles.recipeDescription, { color: colors.muted }]}
                      numberOfLines={3}
                    >
                      {recipe.description}
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    onPress={() => editrecipe(recipe, index)}
                    style={[styles.editButton, { backgroundColor: colors.surface }]}
                  >
                    <Text style={{ color: colors.text, fontWeight: "700" }}>
                      Edit
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => deleterecipe(index)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.buttonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    ...pageFrame,
    ...pageSpacing,
    maxWidth: 1180,
    flex: 1,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  backButton: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  addButtonContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 45,
    marginBottom: 45,
    width: "100%",
  },
  addButton: {
    paddingHorizontal: 35,
    paddingVertical: 16,
    borderRadius: 11,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  headingContainer: {
    marginBottom: 22,
  },
  heading: {
    fontSize: 29,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 14,
    paddingBottom: 30,
  },
  recipeCard: {
    borderWidth: 1,
    borderRadius: 17,
    overflow: "hidden",
    marginBottom: 4,
    paddingBottom: 12,
  },
  recipeImage: {
    width: "100%",
    height: 170,
  },
  imagePlaceholder: {
    height: 130,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3EBDD",
  },
  cardContent: {
    padding: 13,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  recipeDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 12,
  },
  editButton: {
    flex: 1,
    padding: 11,
    borderRadius: 9,
    alignItems: "center",
  },
  deleteButton: {
    flex: 1,
    padding: 11,
    borderRadius: 9,
    alignItems: "center",
    backgroundColor: "#DC2626",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  emptyIcon: {
    fontSize: 55,
  },
  emptyText: {
    fontSize: 19,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },
  emptyHint: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
});
