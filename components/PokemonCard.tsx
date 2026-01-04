import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  Animated,
  StyleSheet,
  Platform,
  Pressable,
} from "react-native";

type Props = {
  pokemon: any;
  index: number;
  onPress: () => void;
  typeColors: Record<string, string>;
};

export default function PokemonCard({
  pokemon,
  index,
  onPress,
  typeColors,
}: Props) {
  const entryAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  /* =======================
     ENTRADA POKEDEX
  ======================= */
  useEffect(() => {
    Animated.spring(entryAnim, {
      toValue: 1,
      delay: index * 70,
      speed: 14,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [entryAnim, index]);

  const translateY = entryAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  const rotateX = entryAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["8deg", "0deg"],
  });

  /* =======================
     INTERACCIÓN PRESS
  ======================= */
  function pressIn() {
    Animated.spring(pressAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  }

  function pressOut() {
    Animated.spring(pressAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: entryAnim,
          transform: [{ translateY }, { scale: pressAnim }, { rotateX }],
        },
      ]}
    >
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress} // ✅ solo tap válido
        pressRetentionOffset={30}
        android_disableSound
      >
        <View style={styles.card}>
          <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

          <Image
            source={{ uri: pokemon.spriteUrl }}
            style={styles.sprite}
          />

          <Text style={styles.name}>{pokemon.name}</Text>

          <View style={styles.types}>
            {pokemon.types.map((t: string) => (
              <View
                key={t}
                style={[
                  styles.typeChip,
                  { backgroundColor: typeColors[t] || "#999" },
                ]}
              >
                <Text style={styles.typeText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/* =======================
   STYLES
======================= */
const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },

  card: {
    backgroundColor: "#FDFDFD",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",

    borderWidth: 1,
    borderColor: "#E5E7EB",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
      },
      android: {
        elevation: 6,
      },
    }),
  },

  number: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },

  sprite: {
    width: 76,
    height: 76,
    marginBottom: 6,
  },

  name: {
    fontWeight: "700",
    fontSize: 14,
    textTransform: "capitalize",
    marginBottom: 6,
  },

  types: {
    flexDirection: "row",
    gap: 6,
  },

  typeChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },

  typeText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
