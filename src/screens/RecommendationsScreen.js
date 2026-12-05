import { pageSpacing, pageFrame } from "../styles/layout";
import React from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from "react-native";

import { useTheme } from "../context/ThemeContext";

import MealRecommendations from "../components/MealRecommendations";

export default function RecommendationsScreen({ route, navigation }) {
  const { colors } = useTheme();

  const foods = route?.params?.foods || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => navigation.goBack()}
          style={[
            styles.backButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border
            }
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={[styles.backText, { color: colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.text }]}>
          Recipe Recommendations
        </Text>

        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Explore ideas for breakfast, lunch, dinner, desserts and light snacks.
        </Text>

        <MealRecommendations foods={foods} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    ...pageSpacing,
  },

  backButton: {
    alignSelf: "flex-start",
    marginLeft: "4%",
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 12
  },

  backText: {
    fontSize: 14,
    fontWeight: "700"
  },

  title: {
    width: "92%",
    maxWidth: 1380,
    alignSelf: "center",
    fontSize: 27,
    fontWeight: "800"
  },

  subtitle: {
    width: "92%",
    maxWidth: 1380,
    alignSelf: "center",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 4
  }
});
