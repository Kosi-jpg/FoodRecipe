import { useTheme } from "../context/ThemeContext";
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../redux/favoritesSlice";

const recipeKey = (item) =>
  String(item?.idFood ?? item?.id ?? item?.recipeId ?? item?.title ?? "");

export default function CustomRecipesScreen() {
  const { isDark, colors, toggleTheme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const recipe = route.params?.recipe;

  const favorites = useSelector(
    (state) => state.favorites.favoriterecipes || []
  );

  if (!recipe) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>No recipe details available.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isFavourite = favorites.some(
    (item) => recipeKey(item) === recipeKey(recipe)
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {recipe.image ? (
        <Image source={{ uri: recipe.image }} style={styles.recipeImage} />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text>No image provided</Text>
        </View>
      )}

      <View style={styles.topButtonsContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.actionButton}>
          <Text>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => dispatch(toggleFavorite(recipe))}
          style={styles.actionButton}
        >
          <Text style={styles.favoriteText}>{isFavourite ? "♥" : "♡"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: colors.text }]}>{recipe.title}</Text>
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Content</Text>
          <Text style={[styles.contentText, { color: colors.text }]}>{recipe.description}</Text>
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
    paddingBottom: 30,
  },
  recipeImage: {
    width: wp(98),
    height: hp(42),
    borderRadius: 20,
    alignSelf: "center",
    marginTop: 4,
  },
  imagePlaceholder: {
    width: wp(98),
    height: hp(30),
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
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
    padding: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
  favoriteText: {
    color: "#E11D48",
    fontSize: 20,
  },
  contentContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(3),
  },
  title: {
    fontSize: hp(3),
    fontWeight: "bold",
    color: "#4B5563",
    marginBottom: hp(2),
  },
  sectionContainer: {
    marginBottom: hp(2),
  },
  sectionTitle: {
    fontSize: hp(2.5),
    fontWeight: "bold",
    color: "#4B5563",
    marginBottom: hp(1),
  },
  contentText: {
    fontSize: hp(1.8),
    color: "#4B5563",
    lineHeight: hp(2.7),
  },
  backText: {
    color: "#4F75FF",
    margin: 20,
  },
});
