import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Animated,
  Easing,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

export default function Recipe({ categories, foods }) {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const [hoveredRecipe, setHoveredRecipe] = React.useState(null);

  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [entrance]);


  const columns = width >= 1250 ? 3 : width >= 760 ? 2 : 1;
  const cardWidth =
    columns === 1 ? "100%" : columns === 2 ? "48.5%" : "32%";

  const renderItem = ({ item }) => (
    <Pressable
      onPress={() => navigation.navigate("RecipeDetail", item)}
      onHoverIn={() => setHoveredRecipe(
        String(item.idFood || item.recipeId || item.id || item.recipeName || "recipe")
      )}
      onHoverOut={() => setHoveredRecipe(null)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          width: cardWidth,
        },
        hoveredRecipe === String(
          item.idFood || item.recipeId || item.id || item.recipeName || "recipe"
        ) && styles.cardHovered,
        pressed && styles.cardPressed,
      ]}
      testID="articleDisplay"
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.recipeImage }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.imageShade} />

        <View style={styles.imageLabel}>
          <Text style={styles.imageLabelText}>
            {item.recipeOrigin || item.category || "RECIPE"}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text
          style={[styles.recipeName, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.recipeName}
        </Text>

        <Text
          style={[styles.description, { color: colors.muted }]}
          numberOfLines={2}
        >
          {item.cookingDescription ||
            item.recipeInstructions ||
            "Discover how to prepare this delicious recipe."}
        </Text>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.cardFooter}>
          <Text style={[styles.categoryLabel, { color: colors.muted }]}>
            {item.recipeCategory || item.category || "Recipe"}
          </Text>

          <View style={styles.viewRecipeContainer}>
            <Text style={[styles.viewRecipe, { color: colors.primary }]}>
              View recipe
            </Text>
            <Text style={[styles.arrow, { color: colors.primary }]}>→</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: colors.background },
        {
          opacity: entrance,
          transform: [{
            translateY: entrance.interpolate({
              inputRange: [0, 1],
              outputRange: [18, 0],
            }),
          }],
        },
      ]}
    >
      <View style={styles.headingRow}>
        <View style={styles.headingText}>
          <Text style={[styles.title, { color: colors.text }]}>
            Explore recipes
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Something delicious is waiting for you
          </Text>
        </View>

        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.count, { color: colors.text }]}>
            {foods?.length || 0} recipes
          </Text>
        </View>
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
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />

      {(!foods || foods.length === 0) && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🍽️</Text>
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            No recipes in this category yet.
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1380,
    alignSelf: "center",
    paddingHorizontal: 26,
    marginTop: 42,
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
    gap: 12,
  },
  headingText: {
    flex: 1,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
  },
  countBadge: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  count: {
    fontSize: 12,
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 30,
  },
  row: {
    justifyContent: "space-between",
  },
  card: {
    marginBottom: 22,
    borderRadius: 19,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHovered: {
    transform: [{ translateY: -4 }, { scale: 1.01 }],
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.92,
  },
  imageContainer: {
    width: "100%",
    height: 185,
    position: "relative",
    backgroundColor: "#E7E5E4",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  imageLabel: {
    position: "absolute",
    left: 13,
    bottom: 13,
    backgroundColor: "rgba(25, 20, 16, 0.78)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  imageLabelText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardContent: {
    padding: 18,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    minHeight: 40,
  },
  divider: {
    height: 1,
    marginTop: 16,
    marginBottom: 13,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  viewRecipeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  viewRecipe: {
    fontSize: 12,
    fontWeight: "800",
  },
  arrow: {
    fontSize: 17,
    fontWeight: "800",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 35,
  },
  emptyIcon: {
    fontSize: 30,
    marginBottom: 10,
  },
  emptyText: {
    textAlign: "center",
  },
});
