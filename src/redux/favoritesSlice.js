import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  favoriterecipes: [],
};

const getRecipeKey = (recipe) =>
  String(recipe.idFood || recipe.id || recipe.recipeId || recipe.title || "");

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    toggleFavorite: (state, action) => {
      const recipe = action.payload;
      const recipeKey = getRecipeKey(recipe);

      const existingIndex = state.favoriterecipes.findIndex(
        (item) => getRecipeKey(item) === recipeKey
      );

      if (existingIndex >= 0) {
        state.favoriterecipes.splice(existingIndex, 1);
      } else {
        state.favoriterecipes.push(recipe);
      }
    },
  },
});

export const { toggleFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
