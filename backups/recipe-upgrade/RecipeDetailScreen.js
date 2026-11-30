import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { toggleFavorite } from "../redux/favoritesSlice";

const recipeKey = (item) =>
  String(item?.idFood ?? item?.id ?? item?.recipeId ?? item?.title ?? "");

export default function RecipeDetailScreen({ route }) {
  const recipe = route.params || {};
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const favorites = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );

  const isFavourite = favorites.some(
    (item) => recipeKey(item) === recipeKey(recipe)
  );

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];

  const instructions =
    recipe.recipeInstructions ||
    recipe.description ||
    recipe.cookingDescription ||
    "No instructions available.";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.imageContainer}>
        {recipe.recipeImage ? (
          <Image
            source={{ uri: recipe.recipeImage }}
            style={styles.recipeImage}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text>No recipe image</Text>
          </View>
        )}
      </View>

      <View style={styles.topButtonsContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.actionButton}
        >
          <Text style={styles.actionText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => dispatch(toggleFavorite(recipe))}
          style={styles.actionButton}
        >
          <Text style={styles.favoriteText}>
            {isFavourite ? "♥" : "♡"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.recipeTitle}>
          {recipe.recipeName || recipe.title || "Untitled recipe"}
        </Text>

        <Text style={styles.recipeCategory}>
          {recipe.recipeCategory || recipe.category || "Recipe"}
          {recipe.recipeOrigin ? ` • ${recipe.recipeOrigin}` : ""}
        </Text>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {ingredients.length > 0 ? (
            ingredients.map((item, index) => (
              <View key={`${item.ingredientName}-${index}`} style={styles.ingredientItem}>
                <Text style={styles.ingredientText}>
                  • {item.ingredientName || "Ingredient"}
                  {item.measure ? ` — ${item.measure}` : ""}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No ingredients listed.</Text>
          )}
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          <Text style={styles.bodyText}>{instructions}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 35,
  },
  imageContainer: {
    alignItems: "center",
  },
  recipeImage: {
    width: wp(98),
    height: hp(40),
    borderRadius: 20,
    marginTop: 4,
  },
  imagePlaceholder: {
    width: wp(98),
    height: hp(30),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    borderRadius: 20,
  },
  topButtonsContainer: {
    position: "absolute",
    top: hp(4),
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: wp(5),
  },
  actionButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  actionText: {
    color: "#333333",
    fontWeight: "600",
  },
  favoriteText: {
    color: "#E11D48",
    fontSize: 20,
  },
  contentContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(3),
  },
  recipeTitle: {
    fontSize: hp(3),
    fontWeight: "bold",
    color: "#374151",
  },
  recipeCategory: {
    fontSize: hp(1.8),
    color: "#9CA3AF",
    marginTop: 6,
    marginBottom: hp(2),
  },
  sectionContainer: {
    marginTop: hp(2),
  },
  sectionTitle: {
    fontSize: hp(2.5),
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 12,
  },
  ingredientItem: {
    backgroundColor: "#FFF9E1",
    padding: 11,
    borderRadius: 8,
    marginBottom: 8,
  },
  ingredientText: {
    fontSize: hp(1.8),
    color: "#374151",
  },
  bodyText: {
    fontSize: hp(1.8),
    color: "#4B5563",
    lineHeight: hp(2.8),
  },
});
