import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const STORAGE_KEY = "customrecipes";

export default function MyRecipeScreen() {
  const navigation = useNavigation();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleAddrecipe = () => {
    navigation.navigate("RecipesFormScreen");
  };

  const handlerecipeClick = (recipe) => {
    navigation.navigate("CustomRecipesScreen", { recipe });
  };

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

  const editrecipe = (recipe, index) => {
    navigation.navigate("RecipesFormScreen", {
      recipeToEdit: recipe,
      recipeIndex: index,
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleAddrecipe} style={styles.addButton}>
        <Text style={styles.addButtonText}>+ Add New Recipe</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#F59E0B" />
      ) : recipes.length === 0 ? (
        <Text style={styles.emptyText}>No recipes added yet.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {recipes.map((recipe, index) => (
            <View key={recipe.id || index} style={styles.recipeCard}>
              <TouchableOpacity onPress={() => handlerecipeClick(recipe)}>
                {recipe.image ? (
                  <Image
                    source={{ uri: recipe.image }}
                    style={styles.recipeImage}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={styles.recipeTitle}>{recipe.title}</Text>
                <Text style={styles.recipeDescription} numberOfLines={3}>
                  {recipe.description}
                </Text>
              </TouchableOpacity>

              <View style={styles.actionButtonsContainer}>
                <TouchableOpacity
                  onPress={() => editrecipe(recipe, index)}
                  style={styles.editButton}
                >
                  <Text style={styles.buttonText}>Edit</Text>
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(4),
    backgroundColor: "#F9FAFB",
  },
  backButton: {
    marginBottom: hp(2),
  },
  backButtonText: {
    fontSize: hp(2.2),
    color: "#4F75FF",
  },
  addButton: {
    backgroundColor: "#4F75FF",
    padding: 13,
    alignItems: "center",
    borderRadius: 8,
    marginBottom: hp(2),
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: hp(2),
  },
  scrollContainer: {
    paddingBottom: hp(3),
  },
  emptyText: {
    textAlign: "center",
    fontSize: hp(2),
    color: "#6B7280",
    marginTop: hp(5),
  },
  recipeCard: {
    backgroundColor: "#FFFFFF",
    padding: wp(3),
    borderRadius: 10,
    marginBottom: hp(2),
    elevation: 2,
  },
  recipeImage: {
    width: "100%",
    height: hp(20),
    borderRadius: 8,
    marginBottom: hp(1),
  },
  recipeTitle: {
    fontSize: hp(2.1),
    fontWeight: "600",
    color: "#111827",
    marginBottom: 5,
  },
  recipeDescription: {
    fontSize: hp(1.8),
    color: "#6B7280",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    marginTop: hp(1.5),
    gap: 10,
  },
  editButton: {
    backgroundColor: "#4F75FF",
    padding: 10,
    borderRadius: 6,
    flex: 1,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#DC2626",
    padding: 10,
    borderRadius: 6,
    flex: 1,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
