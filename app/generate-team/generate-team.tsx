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
import { useRouter } from "expo-router";
import { useRef } from "react";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

/* -------------------- CONSTANTES -------------------- */
const GAP = 16;
const CARD_WIDTH = (width - GAP * 3) / 2;

/* -------------------- TIPOS -------------------- */
type Option = {
  id: string;
  label: string;
  description: string;
  route: string;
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
    description: "Equipo totalmente aleatorio",
    route: "/generate-team/random",
    image: require("../../assets/images/random.png"),
  },
  {
    id: "legendary",
    label: "Legendarios",
    description: "Decide cuántos legendarios",
    route: "/generate-team/legendary",
    image: require("../../assets/images/legendary.png"),
  },
  {
    id: "generation",
    label: "Generación",
    description: "Filtrado por generaciones",
    route: "/generate-team/generation",
    image: require("../../assets/images/generation.png"),
  },
  {
    id: "types",
    label: "Tipos",
    description: "Uno o varios tipos",
    route: "/generate-team/types",
    image: require("../../assets/images/types.png"),
  },
  {
    id: "crear-team",
    label: "Crea tu Equipo",
    description: "Crea tu equipo personalizado",
    route: "/generate-team/create-team/team-choice",
    image: require("../../assets/images/create-team.png"),
  },

  {
    id: "show-team-created",
    label: "Equipos Guardados",
    description: "Ver Equipos Guardados",
    route: "/generate-team/create-team/show-teams-created",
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
      {/* BLUR SUAVE */}
      <BlurView intensity={30} style={StyleSheet.absoluteFillObject} />

      {/* OSCURECIDO BASE */}
      <View style={styles.darkOverlay} />

      {/* DEGRADADO PARA PROFUNDIDAD */}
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
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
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
      toValue: 1.05,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      accessibilityRole="button"
      accessibilityLabel={option.label}
      accessibilityHint={option.description}
      style={isSingleLast && styles.singleCardWrapper}
    >
      <Animated.View
        style={[
          styles.card,
          styles.legendaryBorder,
          { transform: [{ scale }] },
        ]}
      >
        <Image source={option.image} style={styles.cardImage} />

        {/* OVERLAY MÁS OPACO → GLASS EFFECT */}
        <LinearGradient
          colors={["rgba(0,0,0,0.15)", "rgba(0,0,0,0.75)"]}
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
    flex: 200,
  },

  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(11, 1, 1, 0)",
  },

  container: {
    padding: GAP,
    paddingBottom: 32,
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
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#000",
    marginBottom: GAP,
    borderWidth: 2,
    borderColor: "#000",
    elevation: 8,
  },

  legendaryBorder: {
    borderColor: "#FFD700",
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
    padding: 12,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFF",
    textAlign: "center",
  },

  cardDescription: {
    fontSize: 12,
    color: "#DDD",
    textAlign: "center",
    marginTop: 4,
  },
});