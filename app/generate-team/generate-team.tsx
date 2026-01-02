import { View, Text, StyleSheet, Image, ImageBackground, Pressable, Animated, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useRef } from "react";

const { width } = Dimensions.get("window");

const options = [
  {
    id: "random",
    label: "Equipo Aleatorio",
    description: "Genera un equipo totalmente aleatorio de Pokémon con builds.",
    route: "/generate-team/random",
    image: require("../../assets/images/random.png"),
  },
  {
    id: "legendary",
    label: "Por Legendarios",
    description: "Decide cuántos legendarios tendrá el equipo.",
    route: "/generate-team/legendary",
    image: require("../../assets/images/legendary.png"),
  },
  {
    id: "generation",
    label: "Por Generación",
    description: "Genera equipos filtrados por generaciones.",
    route: "/generate-team/generation",
    image: require("../../assets/images/generation.png"),
  },
  {
    id: "types",
    label: "Por Tipos",
    description: "Genera equipos por uno o varios tipos.",
    route: "/generate-team/types",
    image: require("../../assets/images/types.png"),
  },
];

export default function GenerateTeamMenuScreen() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require("../../assets/images/fire-bg.gif")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        {options.map((opt) => (
          <OptionCard key={opt.id} option={opt} onPress={() => router.push(opt.route)} />
        ))}
      </View>
    </ImageBackground>
  );
}

function OptionCard({ option, onPress }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, { toValue: 1.05, useNativeDriver: true }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut}>
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Image source={option.image} style={styles.cardImage} />
        <View style={styles.cardOverlay}>
          <Text style={styles.cardTitle}>{option.label}</Text>
          <Text style={styles.cardDescription}>{option.description}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    gap: 20,
  },
  card: {
    height: 160,
    width: width - 32,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#000",
    borderWidth: 2,
    borderColor: "#000",
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    opacity: 0.85,
  },
  cardOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 6,
    textAlign: "center",
  },
  cardDescription: {
    fontSize: 14,
    color: "#EEE",
    textAlign: "center",
  },
});
