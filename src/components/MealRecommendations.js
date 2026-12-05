import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

const mealSections = [
  {
    title: "Breakfast",
    subtitle: "Start your day with something delicious",
    categories: ["Breakfast"],
  },
  {
    title: "Lunch",
    subtitle: "Tasty ideas for your midday meal",
    categories: ["Chicken", "Beef", "Seafood", "Pasta", "Vegetarian"],
  },
  {
    title: "Dinner",
    subtitle: "Make tonight's meal special",
    categories: ["Lamb", "Vegan", "Chicken", "Beef", "Seafood", "Pasta"],
  },
  {
    title: "Dessert",
    subtitle: "Something sweet to finish",
    categories: ["Dessert"],
  },
  {
    title: "Light Snacks",
    subtitle: "Small bites and lighter ideas",
    categories: ["Side", "Starter", "Vegetarian"],
  },
];

export default function MealRecommendations({ foods = [] }) {
  const navigation = useNavigation();
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {mealSections.map((section) => {
        const recommendations = foods
          .filter((food) =>
            section.categories.includes(
              food.category || food.recipeCategory
            )
          )
          .slice(0, 8);

        if (recommendations.length === 0) {
          return null;
        }

        return (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {section.title}
              </Text>

              <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
                {section.subtitle}
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recipeScroll}
            >
              {recommendations.map((item, index) => (
                <TouchableOpacity
                  key={`${section.title}-${item.idFood || item.recipeId || index}`}
                  activeOpacity={0.85}
                  style={[
                    styles.recipeCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() =>
                    navigation.navigate("RecipeDetail", item)
                  }
                >
                  <Image
                    source={{ uri: item.recipeImage }}
                    style={styles.recipeImage}
                    resizeMode="cover"
                  />

                  <View style={styles.recipeInfo}>
                    <Text
                      numberOfLines={2}
                      style={[styles.recipeName, { color: colors.text }]}
                    >
                      {item.recipeName || "Untitled recipe"}
                    </Text>

                    <View style={styles.recipeMeta}>
                      <Text style={[styles.recipeCategory, { color: colors.primary }]}>
                        {item.category || item.recipeCategory || "Recipe"}
                      </Text>

                      {typeof item.prepTime === "number" &&
                        typeof item.cookingTime === "number" && (
                          <Text style={[styles.recipeTime, { color: colors.muted }]}>
                            {item.prepTime + item.cookingTime} min
                          </Text>
                        )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "92%",
    maxWidth: 1380,
    alignSelf: "center",
    marginTop: 24,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeading: {
    paddingHorizontal: 0,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 5,
  },
  recipeScroll: {
    paddingHorizontal: 0,
    gap: 14,
    paddingBottom: 5,
  },
  recipeCard: {
    width: 225,
    borderWidth: 1,
    borderRadius: 17,
    overflow: "hidden",
  },
  recipeImage: {
    width: "100%",
    height: 135,
    backgroundColor: "#E7E5E4",
  },
  recipeInfo: {
    padding: 13,
  },
  recipeName: {
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
    minHeight: 42,
  },
  recipeMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
    gap: 8,
  },
  recipeCategory: {
    fontSize: 11,
    fontWeight: "800",
  },
  recipeTime: {
    fontSize: 11,
    fontWeight: "600",
  },
});
