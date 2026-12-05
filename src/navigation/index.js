import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import WelcomeScreen from "../screens/WelcomeScreen";
import AuthScreen from "../screens/AuthScreen";
import MyRecipeScreen from "../screens/MyRecipeScreen";
import CustomRecipesScreen from "../screens/CustomRecipesScreen";
import RecipesFormScreen from "../screens/RecipesFormScreen";
import FavoriteScreen from "../screens/FavoriteScreen";
import RecipeDetailScreen from "../screens/RecipeDetailScreen";
import CookingModeScreen from "../screens/CookingModeScreen";
import ShoppingListScreen from "../screens/ShoppingListScreen";
import MealPlannerScreen from "../screens/MealPlannerScreen";
import ProfileScreen from "../screens/SettingsScreen";
import RecommendationsScreen from "../screens/RecommendationsScreen";

const Stack = createNativeStackNavigator();

function AppNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          animationDuration: 260,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Recommendations" component={RecommendationsScreen} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
        <Stack.Screen name="CookingMode" component={CookingModeScreen} />
        <Stack.Screen name="MyFood" component={MyRecipeScreen} />
        <Stack.Screen name="CustomRecipesScreen" component={CustomRecipesScreen} />
        <Stack.Screen name="RecipesFormScreen" component={RecipesFormScreen} />
        <Stack.Screen name="FavoriteScreen" component={FavoriteScreen} />

      <Stack.Screen
        name="ShoppingList"
        component={ShoppingListScreen}
        options={{ title: "Shopping List" }}
      />
      <Stack.Screen
        name="MealPlanner"
        component={MealPlannerScreen}
        options={{ title: "Meal Planner" }}
      />
</Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigation;
