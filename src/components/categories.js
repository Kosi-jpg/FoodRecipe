import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";

export default function Categories({
  categories,
  activeCategory,
  handleChangeCategory,
}) {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const scrollRef = useRef(null);
  const entrance = useRef(new Animated.Value(0)).current;
  const activeScale = useRef(new Animated.Value(0.96)).current;


  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [entrance]);


  useEffect(() => {
    activeScale.setValue(0.96);

    const animation = Animated.spring(activeScale, {
      toValue: 1.04,
      friction: 6,
      tension: 100,
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [activeCategory, activeScale]);

  const [scrollPosition, setScrollPosition] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  const maxScroll = Math.max(0, contentWidth - viewportWidth);
  const canScrollLeft = scrollPosition > 5;
  const canScrollRight = scrollPosition < maxScroll - 5;

  const scrollCategories = (direction) => {
    const nextPosition = Math.max(
      0,
      Math.min(maxScroll, scrollPosition + direction * 300)
    );

    scrollRef.current?.scrollTo({
      x: nextPosition,
      animated: true,
    });
  };

  const categoryItems = [
    {
      name: "My Food",
      image: "https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=300",
      action: () => navigation.navigate("MyFood"),
      personal: true,
      marker: "＋",
      personalColor: "#438B65",
    },
    {
      name: "My Favorites",
      image: "https://images.unsplash.com/photo-1463740839922-2d3b7e426a56?q=80&w=300",
      action: () => navigation.navigate("FavoriteScreen"),
      personal: true,
      marker: "♥",
      personalColor: "#D66A78",
    },
    ...(categories || []).map((cat) => ({
      name: cat.strCategory,
      image: cat.strCategoryThumb,
      action: () => handleChangeCategory(cat.strCategory),
      active: cat.strCategory === activeCategory,
      personal: false,
    })),
  ];

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: entrance,
          transform: [{
            translateY: entrance.interpolate({
              inputRange: [0, 1],
              outputRange: [12, 0],
            }),
          }],
        },
      ]}
    >
      <View style={styles.sectionHeading}>
        <View style={styles.headingText}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Browse categories
          </Text>
          <Text style={[styles.subheading, { color: colors.muted }]}>
            Find your next favourite meal
          </Text>
        </View>

        <View style={styles.arrowContainer}>
          {canScrollLeft && (
            <TouchableOpacity
              onPress={() => scrollCategories(-1)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Scroll categories left"
              style={[
                styles.arrowButton,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.arrowText, { color: colors.text }]}>
                ‹
              </Text>
            </TouchableOpacity>
          )}

          {canScrollRight && (
            <TouchableOpacity
              onPress={() => scrollCategories(1)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Scroll categories right"
              style={[
                styles.arrowButton,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.arrowText, { color: colors.text }]}>
                ›
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
        onLayout={(event) =>
          setViewportWidth(event.nativeEvent.layout.width)
        }
        onContentSizeChange={(width) => setContentWidth(width)}
        onScroll={(event) =>
          setScrollPosition(event.nativeEvent.contentOffset.x)
        }
        scrollEventThrottle={16}
      >
        {categoryItems.map((item, index) => {
          const isActive = !!item.active;

          const ringColor = item.personal
            ? item.personalColor
            : isActive
              ? colors.accent
              : colors.border;

          return (
            <TouchableOpacity
              key={`${item.name}-${index}`}
              onPress={item.action}
              activeOpacity={0.78}
              style={styles.categoryItem}
            >
              <Animated.View
                style={[
                  styles.outerCircle,
                  {
                    borderColor: ringColor,
                    backgroundColor: colors.surface,
                  },
                  isActive && [
                    styles.activeCircle,
                    { transform: [{ scale: activeScale }] },
                  ],
                  item.personal && styles.personalCircle,
                ]}
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.categoryImage}
                  resizeMode="cover"
                />

                {item.personal && (
                  <View
                    style={[
                      styles.personalMarker,
                      { backgroundColor: item.personalColor },
                    ]}
                  >
                    <Text style={styles.markerText}>{item.marker}</Text>
                  </View>
                )}
              </Animated.View>

              <Text
                numberOfLines={1}
                style={[
                  styles.categoryText,
                  {
                    color: isActive ? colors.accent : colors.text,
                    fontWeight: isActive ? "900" : "700",
                  },
                ]}
              >
                {item.name}
              </Text>

              {isActive && (
                <View
                  style={[
                    styles.activeIndicator,
                    { backgroundColor: colors.accent },
                  ]}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    maxWidth: 1380,
    alignSelf: "center",
    paddingHorizontal: 26,
    marginTop: 10,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  headingText: {
    flex: 1,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: 13,
    marginTop: 5,
  },
  arrowContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    fontSize: 29,
    lineHeight: 32,
    fontWeight: "600",
    marginTop: -3,
  },
  categoryScroll: {
    gap: 21,
    paddingHorizontal: 3,
    paddingTop: 4,
    paddingBottom: 14,
  },
  categoryItem: {
    width: 112,
    alignItems: "center",
  },
  outerCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 2,
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  activeCircle: {
    borderWidth: 4,
  },
  personalCircle: {
    borderWidth: 2.5,
  },
  categoryImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    backgroundColor: "#E7E5E4",
  },
  personalMarker: {
    position: "absolute",
    right: -1,
    bottom: 1,
    width: 27,
    height: 27,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#171412",
    alignItems: "center",
    justifyContent: "center",
  },
  markerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },
  categoryText: {
    fontSize: 12,
    textAlign: "center",
    maxWidth: 112,
  },
  activeIndicator: {
    width: 18,
    height: 3,
    borderRadius: 3,
    marginTop: 6,
  },
});
