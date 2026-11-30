import React from "react";
import {
  View, Text, Pressable, Image, StyleSheet,
  FlatList, useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

export default function Recipe({ categories, foods }) {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();

  const columns = width >= 1200 ? 4 : width >= 760 ? 3 : 2;

  const renderItem = ({ item }) => (
    <Pressable
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          width: `${100 / columns - 2}%`,
        },
      ]}
      onPress={() => navigation.navigate("RecipeDetail", item)}
      testID="articleDisplay"
    >
      <Image
        source={{ uri: item.recipeImage }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={[styles.recipeName, { color: colors.text }]} numberOfLines={2}>
          {item.recipeName}
        </Text>
        <Text style={[styles.description, { color: colors.muted }]} numberOfLines={3}>
          {item.cookingDescription || item.recipeInstructions}
        </Text>
        <Text style={[styles.viewRecipe, { color: colors.primary }]}>
          View recipe →
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headingRow}>
        <Text style={[styles.title, { color: colors.text }]}>Explore recipes</Text>
        <Text style={[styles.count, { color: colors.muted }]}>
          {foods?.length || 0} recipes
        </Text>
      </View>

      <FlatList
        testID="recipesDisplay"
        key={`recipe-columns-${columns}`}
        data={foods || []}
        keyExtractor={(item, index) =>
          String(item.idFood || item.recipeId || index)
        }
        renderItem={renderItem}
        numColumns={columns}
        columnWrapperStyle={styles.row}
        scrollEnabled={false}
      />

      {(!foods || foods.length === 0) && (
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          No recipes in this category yet.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    paddingHorizontal: 18,
    marginTop: 22,
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
  },
  count: {
    fontSize: 13,
  },
  row: {
    justifyContent: "flex-start",
    gap: 12,
  },
  card: {
    marginBottom: 16,
    borderRadius: 17,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  image: {
    width: "100%",
    height: 145,
    backgroundColor: "#E7E5E4",
  },
  cardContent: {
    padding: 12,
  },
  recipeName: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  viewRecipe: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
  },
  emptyText: {
    textAlign: "center",
    marginVertical: 28,
  },
});
