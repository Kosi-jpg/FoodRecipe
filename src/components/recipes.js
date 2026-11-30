import React from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  FlatList,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";

export default function Recipe({ categories, foods }) {
  const navigation = useNavigation();

  const renderItem = ({ item }) => (
    <Pressable
      style={styles.cardContainer}
      onPress={() => navigation.navigate("RecipeDetail", item)}
      testID="articleDisplay"
    >
      <Image
        source={{ uri: item.recipeImage }}
        style={styles.articleImage}
        resizeMode="cover"
      />
      <Text style={styles.articleText} numberOfLines={2}>
        {item.recipeName}
      </Text>
      <Text style={styles.articleDescription} numberOfLines={3}>
        {item.cookingDescription || item.recipeInstructions}
      </Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recipes</Text>
      <FlatList
        testID="recipesDisplay"
        data={foods || []}
        keyExtractor={(item, index) =>
          String(item.idFood || item.recipeId || index)
        }
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        scrollEnabled={false}
      />
      {(!foods || foods.length === 0) && (
        <Text style={styles.emptyText}>No recipes in this category.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: wp(4),
    marginTop: hp(2),
  },
  title: {
    fontSize: hp(3),
    fontWeight: "600",
    color: "#52525B",
    marginBottom: hp(1.5),
  },
  cardContainer: {
    flex: 1,
    marginBottom: hp(2),
    paddingHorizontal: wp(1.5),
  },
  articleImage: {
    width: "100%",
    height: hp(17),
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
  },
  articleText: {
    fontSize: hp(1.7),
    fontWeight: "600",
    color: "#52525B",
    marginTop: hp(0.8),
  },
  articleDescription: {
    fontSize: hp(1.35),
    color: "#6B7280",
    marginTop: hp(0.5),
  },
  row: {
    justifyContent: "space-between",
  },
  emptyText: {
    color: "#6B7280",
    fontSize: hp(1.8),
    marginVertical: hp(2),
  },
});
