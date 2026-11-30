import React from "react";
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../context/ThemeContext";

export default function Categories({
  categories,
  activeCategory,
  handleChangeCategory,
}) {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const imageSize = Math.max(54, Math.min(76, width * 0.16));

  const categoryItems = [
    {
      name: "My Food",
      image: "https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=800",
      action: () => navigation.navigate("MyFood"),
    },
    {
      name: "My Favorites",
      image: "https://images.unsplash.com/photo-1463740839922-2d3b7e426a56?q=80&w=800",
      action: () => navigation.navigate("FavoriteScreen"),
    },
    ...categories.map((cat) => ({
      name: cat.strCategory,
      image: cat.strCategoryThumb,
      action: () => handleChangeCategory(cat.strCategory),
      active: cat.strCategory === activeCategory,
    })),
  ];

  return (
    <Animated.View entering={FadeInDown.duration(500).springify()}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {categoryItems.map((item, index) => (
          <TouchableOpacity
            key={`${item.name}-${index}`}
            onPress={item.action}
            style={styles.categoryContainer}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.imageBorder,
                {
                  borderColor: item.active ? colors.primary : colors.border,
                  backgroundColor: item.active ? colors.primary : colors.surface,
                },
              ]}
            >
              <Image
                source={{ uri: item.image }}
                style={{
                  width: imageSize,
                  height: imageSize,
                  borderRadius: imageSize / 2,
                }}
              />
            </View>
            <Text style={[styles.categoryText, { color: colors.text }]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  categoryContainer: {
    alignItems: "center",
    marginRight: 18,
    minWidth: 70,
  },
  imageBorder: {
    padding: 4,
    borderRadius: 100,
    borderWidth: 2,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
});
