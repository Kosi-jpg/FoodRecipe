import { pageSpacing, pageFrame } from "../styles/layout";
import React from "react";
import {
  View, Text, FlatList, Image, StyleSheet,
  TouchableOpacity, useWindowDimensions,
} from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

export default function FavoriteScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();

  const favoriteRecipes = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );

  const imageSize = width >= 700 ? 120 : 92;

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          maxWidth: width >= 900 ? 850 : undefined,
        },
      ]}
      onPress={() =>
        navigation.navigate(
          item.idFood ? "RecipeDetail" : "CustomRecipesScreen",
          item.idFood ? item : { recipe: item }
        )
      }
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: item.recipeImage || item.image }}
        style={{
          width: imageSize,
          height: imageSize,
          borderRadius: 13,
        }}
        resizeMode="cover"
      />
      <View style={styles.textContainer}>
        <Text style={[styles.recipeTitle, { color: colors.text }]}>
          {item.recipeName || item.title}
        </Text>
        <Text
          style={[styles.recipeDescription, { color: colors.muted }]}
          numberOfLines={3}
        >
          {item.cookingDescription || item.description || ""}
        </Text>
        <Text style={[styles.openText, { color: colors.primary }]}>
          Open recipe →
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backButton, { borderColor: colors.border }]}
        >
          <Text style={{ color: colors.text, fontWeight: "600" }}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.heading, { color: colors.text }]}>
          Your favorites
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          The recipes you've saved for later.
        </Text>

        {favoriteRecipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>♡</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>
              No favorites yet
            </Text>
            <Text style={[styles.emptyHint, { color: colors.muted }]}>
              Explore recipes and save the ones you love.
            </Text>
          </View>
        ) : (
          <FlatList
            data={favoriteRecipes}
            keyExtractor={(item, index) =>
              String(item.idFood || item.id || item.recipeId || index)
            }
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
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
    maxWidth: 1000,
    flex: 1,
  },

  backButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginBottom: 22,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  list: {
    paddingBottom: 25,
    alignItems: "center",
  },
  card: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 17,
    padding: 12,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  textContainer: {
    flex: 1,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  recipeDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  openText: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 9,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  emptyIcon: {
    fontSize: 58,
    color: "#D97706",
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 12,
  },
  emptyHint: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
});
