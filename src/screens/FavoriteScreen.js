import React from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

export default function FavoriteScreen() {
  const navigation = useNavigation();

  const favoriteRecipes = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigation.navigate(
          item.idFood ? "RecipeDetail" : "CustomRecipesScreen",
          item.idFood ? item : { recipe: item }
        )
      }
    >
      <Image
        source={{ uri: item.recipeImage || item.image }}
        style={styles.recipeImage}
        resizeMode="cover"
      />
      <View style={styles.textContainer}>
        <Text style={styles.recipeTitle}>
          {item.recipeName || item.title}
        </Text>
        <Text style={styles.recipeDescription} numberOfLines={2}>
          {item.cookingDescription || item.description || ""}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Favorite Recipes</Text>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>Go back</Text>
      </TouchableOpacity>

      {favoriteRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No favorite recipes yet!</Text>
        </View>
      ) : (
        <FlatList
          data={favoriteRecipes}
          keyExtractor={(item, index) =>
            String(item.idFood || item.id || item.recipeId || index)
          }
          renderItem={renderItem}
          contentContainerStyle={styles.listContentContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    paddingTop: hp(4),
  },
  heading: {
    fontSize: hp(3),
    fontWeight: "600",
    color: "#52525B",
    marginHorizontal: wp(5),
    marginBottom: hp(1),
  },
  backButton: {
    backgroundColor: "#2563EB",
    padding: 10,
    borderRadius: 6,
    marginHorizontal: wp(5),
    marginBottom: hp(2),
    width: 100,
    alignItems: "center",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: hp(2.2),
    color: "#6B7280",
  },
  listContentContainer: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(2),
  },
  cardContainer: {
    backgroundColor: "#FFFFFF",
    marginBottom: hp(2),
    padding: wp(3),
    borderRadius: 10,
    elevation: 3,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    flexDirection: "row",
    alignItems: "center",
  },
  recipeImage: {
    width: wp(22),
    height: wp(22),
    borderRadius: 10,
    marginRight: wp(4),
  },
  textContainer: {
    flex: 1,
  },
  recipeTitle: {
    fontSize: hp(2),
    fontWeight: "bold",
    color: "#4B5563",
  },
  recipeDescription: {
    fontSize: hp(1.5),
    color: "#6B7280",
    marginTop: 5,
  },
});
