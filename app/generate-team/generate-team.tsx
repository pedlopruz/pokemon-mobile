import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  Pressable,
  Animated,
  Dimensions,
  FlatList,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import { useRef } from "react";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

/* -------------------- CONSTANTES -------------------- */
const GAP = 16;
const TOP_OFFSET = height * 0.16; // ⬇️ bajamos más el grid
const CARD_WIDTH = (width - GAP * 2.5) / 2;

/* -------------------- TIPOS -------------------- */
type Option = {
  id: string;
  label: string;
  description: string;
  route: Href;
  image: any;
};

type OptionCardProps = {
  option: Option;
  index: number;
  total: number;
  onPress: () => void;
};

/* -------------------- DATA -------------------- */
const options: Option[] = [
  {
    id: "random",
    label: "Equipo Aleatorio",
    description: "Equipo totalmente Aleatorio",
    route: "/generate-team/random",
    image: require("../../assets/images/random.png"),
  },
  {
    id: "legendary",
    label: "Legendarios",
    description: "Decide cuántos Legendarios",
    route: "/generate-team/legendary",
    image: require("../../assets/images/legendary.png"),
  },
  {
    id: "generation",
    label: "Generación",
    description: "Filtrado por Generaciones",
    route: "/generate-team/generation",
    image: require("../../assets/images/generation.png"),
  },
  {
    id: "types",
    label: "Tipos",
    description: "Uno o varios Tipos",
    route: "/generate-team/types",
    image: require("../../assets/images/types.png"),
  },
  {
    id: "crear-team",
    label: "Crea tu Equipo",
    description: "Crea tu Equipo Personalizado",
    route: "/generate-team/create-team/team-choice",
    image: require("../../assets/images/create-team.png"),
  },
  {
    id: "show-team-created",
    label: "Equipos Guardados",
    description: "Ver Equipos Guardados",
    route: "/generate-team/show-teams-created",
    image: require("../../assets/images/team-created.png"),
  },
];

/* -------------------- SCREEN -------------------- */
export default function GenerateTeamMenuScreen() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require("../../assets/images/fire-bg.gif")}
      style={styles.background}
      resizeMode="cover"
    >
      <BlurView intensity={30} style={StyleSheet.absoluteFillObject} />
      <View style={styles.darkOverlay} />

      <LinearGradient
        colors={["rgba(0,0,0,0.75)", "rgba(0,0,0,0.35)", "rgba(0,0,0,0.85)"]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <FlatList
        data={options}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        renderItem={({ item, index }) => (
          <OptionCard
            option={item}
            index={index}
            total={options.length}
            onPress={() => router.push(item.route)}
          />
        )}
      />
    </ImageBackground>
  );
}

/* -------------------- CARD -------------------- */
function OptionCard({ option, onPress, index, total }: OptionCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const isSingleLast = total % 2 !== 0 && index === total - 1;

  const pressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, {
      toValue: 1.06,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={isSingleLast && styles.singleCardWrapper}
    >
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Image source={option.image} style={styles.cardImage} />

        <LinearGradient
          colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.8)"]}
          style={styles.cardOverlay}
        >
          <Text style={styles.cardTitle}>{option.label}</Text>
          <Text style={styles.cardDescription}>{option.description}</Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  container: {
    paddingHorizontal: GAP,
    paddingTop: TOP_OFFSET, // ⬇️ más abajo
    paddingBottom: GAP * 2,
  },

  columnWrapper: {
    justifyContent: "space-between",
  },

  singleCardWrapper: {
    flex: 1,
    alignItems: "center",
  },

  card: {
    width: CARD_WIDTH,
    aspectRatio: 1,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#000",
    marginBottom: GAP * 1.6, // ⬆️ más separación vertical

    // 🟡 CONTRASTE DORADO
    borderWidth: 1.5,
    borderColor: "#FFD700",

    // Glow suave
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },

  cardImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    alignItems: "center",
    padding: 14,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFF",
    textAlign: "center",
  },

  cardDescription: {
    fontSize: 13,
    color: "#E5E5E5",
    textAlign: "center",
    marginTop: 4,
  },
});
