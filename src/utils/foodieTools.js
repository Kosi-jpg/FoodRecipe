import AsyncStorage from "@react-native-async-storage/async-storage";

export const SHOPPING_KEY = "foodie_shopping_list_v1";
export const MEAL_PLAN_KEY = "foodie_meal_plan_v1";

export const getRecipeTitle = (recipe) =>
  recipe?.recipeName || recipe?.title || recipe?.name || "Untitled recipe";

export const getRecipeId = (recipe) =>
  String(recipe?.recipeId || recipe?.id || getRecipeTitle(recipe));

export const loadStoredData = async (key, fallback) => {
  try {
    const saved = await AsyncStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export const saveStoredData = async (key, value) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const addRecipesToShoppingList = async (recipes) => {
  const current = await loadStoredData(SHOPPING_KEY, []);
  const updated = [...current];

  recipes.forEach((recipe) => {
    const ingredients = Array.isArray(recipe?.ingredients)
      ? recipe.ingredients
      : [];

    ingredients.forEach((ingredient) => {
      const name = String(
        ingredient?.ingredientName || ingredient?.name || ""
      ).trim();

      if (!name) return;

      const measure = String(
        ingredient?.measure || ingredient?.quantity || ""
      ).trim();

      const normalized = name.toLowerCase().replace(/\s+/g, " ");
      const recipeTitle = getRecipeTitle(recipe);

      const existing = updated.find(
        (item) => item.normalizedName === normalized
      );

      if (existing) {
        if (
          measure &&
          existing.measures &&
          !existing.measures.includes(measure)
        ) {
          existing.measures.push(measure);
        }

        if (!existing.sources.includes(recipeTitle)) {
          existing.sources.push(recipeTitle);
        }
      } else {
        updated.push({
          id: `${normalized}_${Date.now()}_${updated.length}`,
          name,
          normalizedName: normalized,
          measures: measure ? [measure] : [],
          sources: [recipeTitle],
          checked: false,
        });
      }
    });
  });

  await saveStoredData(SHOPPING_KEY, updated);
  return updated;
};
