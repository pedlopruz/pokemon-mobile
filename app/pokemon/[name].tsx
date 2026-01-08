import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Button,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams } from "expo-router";
import { Pokemon, findPokemonByExactName } from "../../logic/pokedex";
import {copyToClipboard} from "../../logic/team-generator";


/* =======================
   COLORES
======================= */
const typeColors: Record<string, string> = {
  fire: "#e10f0fff",
  water: "#3B82F6",
  grass: "#22C55E",
  electric: "#FACC15",
  ice: "#67E8F9",
  fighting: "#EA580C",
  poison: "#A855F7",
  ground: "#B45309",
  flying: "#818CF8",
  psychic: "#EC4899",
  bug: "#84CC16",
  rock: "#a06909ff",
  ghost: "#4338CA",
  dragon: "#7C3AED",
  dark: "#374151",
  steel: "#9CA3AF",
  fairy: "#F9A8D4",
  normal: "#D1D5DB",
};

const statColors: Record<string, string> = {
  PS: "#EF4444",
  Ataque: "#F97316",
  Defensa: "#EAB308",
  "Ataque Esp.": "#3B82F6",
  "Defensa Esp.": "#6366F1",
  Velocidad: "#22C55E",
  BST: "#10B981",
};

const statIcons: Record<string, string> = {
  PS: "❤️",
  Ataque: "⚔️",
  Defensa: "🛡️",
  "Ataque Esp.": "✨",
  "Defensa Esp.": "🔮",
  Velocidad: "💨",
  BST: "📊",
};

/* =======================
   BARRA ANIMADA
======================= */
function AnimatedStatBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  const animated = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(animated, {
      toValue: value,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const width = animated.interpolate({
    inputRange: [0, max],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.statBarBackground}>
      <Animated.View
        style={[styles.statBarFill, { width, backgroundColor: color }]}
      />
    </View>
  );
}

/* =======================
   SCREEN
======================= */
export default function PokemonDetailScreen() {
  const params = useLocalSearchParams();
  const name =
  typeof params.name === "string" ? params.name : params.name?.[0];
  console.log("PARAM NAME:", name, typeof name);

  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  

  const [buildPage, setBuildPage] = useState(1);
  const BUILDS_PER_PAGE = 1;

  useEffect(() => {
    async function loadPokemon() {
      if (!name) {
        setError("Nombre de Pokémon inválido");
        setLoading(false);
        return;
      }

      try {
        const data = await findPokemonByExactName(name.toLowerCase());
        if (!data) setError("Pokémon no encontrado");
        else {
          if (!data.builds) data.builds = [];
          setPokemon(data);
        }
      } catch {
        setError("Error al cargar Pokémon");
      } finally {
        setLoading(false);
      }
    }

    loadPokemon();
  }, [name]);

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );

  if (!pokemon || error)
    return (
      <View style={styles.centered}>
        <Text style={{ color: "#FFF" }}>{error}</Text>
      </View>
    );

  const bst =
    pokemon.hp +
    pokemon.attack +
    pokemon.defense +
    pokemon.specialAttack +
    pokemon.specialDefense +
    pokemon.speed;

  const builds = pokemon.builds ?? [];
  const start = (buildPage - 1) * BUILDS_PER_PAGE;
  const currentBuilds = builds.slice(start, start + BUILDS_PER_PAGE);
  const totalBuildPages = Math.ceil(builds.length / BUILDS_PER_PAGE);

  const handleCopy = async (id: number, text: string) => {
    await copyToClipboard(text);
    setCopiedId(id);

    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.pokedexBody}>
        {/* CABECERA POKEDEX */}
        <View style={styles.pokedexHeader}>
          <View style={styles.bigLight} />
          <View style={styles.smallLights}>
            <View style={[styles.smallLight, { backgroundColor: "#EF4444" }]} />
            <View style={[styles.smallLight, { backgroundColor: "#FACC15" }]} />
            <View style={[styles.smallLight, { backgroundColor: "#22C55E" }]} />
          </View>
        </View>

        {/* PANTALLA */}
        <View style={styles.pokedexScreen}>
          <ScrollView
            contentContainerStyle={{ paddingBottom: 80 }}
            showsVerticalScrollIndicator={false}
          >
            {/* INFO */}
            <View style={styles.section}>
              <View style={styles.header}>
                <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{pokemon.name}</Text>
                  <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

                  <View style={styles.typesContainer}>
                    {pokemon.types.map((type) => (
                      <View
                        key={type}
                        style={[
                          styles.typeBadge,
                          { backgroundColor: typeColors[type] || "#999" },
                        ]}
                      >
                        <Text style={styles.typeText}>{type}</Text>
                      </View>
                    ))}
                  </View>

                  <Text>Generación: {pokemon.generation ?? "?"}</Text>
                  <Text>Legendario: {pokemon.isLegendary ? "Sí" : "No"}</Text>
                </View>
              </View>
            </View>

            {/* DAÑO */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Daño recibido</Text>

              {[
                { title: "Débil", filter: (v: number) => v > 1 },
                { title: "Resiste", filter: (v: number) => v > 0 && v < 1 },
                { title: "Neutro", filter: (v: number) => v === 1 },
                { title: "Inmune", filter: (v: number) => v === 0 },
              ].map((section) => (
                <View key={section.title}>
                  <Text style={styles.effectivenessTitle}>{section.title}</Text>
                  <View style={styles.effectivenessTypes}>
                    {Object.entries(pokemon.typeEffectiveness)
                      .filter(([_, v]) => section.filter(v))
                      .map(([type, v]) => (
                        <View
                          key={type}
                          style={[
                            styles.effectivenessBadge,
                            { backgroundColor: typeColors[type] || "#999" },
                          ]}
                        >
                          <Text style={styles.effectivenessText}>
                            {type.toUpperCase()} ×{v}
                          </Text>
                        </View>
                      ))}
                  </View>
                </View>
              ))}
            </View>

            {/* STATS */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Stats</Text>

              {[
                { label: "PS", value: pokemon.hp, max: 200 },
                { label: "Ataque", value: pokemon.attack, max: 200 },
                { label: "Defensa", value: pokemon.defense, max: 200 },
                { label: "Ataque Esp.", value: pokemon.specialAttack, max: 200 },
                { label: "Defensa Esp.", value: pokemon.specialDefense, max: 200 },
                { label: "Velocidad", value: pokemon.speed, max: 200 },
                { label: "BST", value: bst, max: 720 },
              ].map((stat) => (
                <View key={stat.label} style={styles.statRow}>
                  <Text style={styles.statLabel}>
                    {statIcons[stat.label]} {stat.label}
                  </Text>
                  <AnimatedStatBar
                    value={stat.value}
                    max={stat.max}
                    color={statColors[stat.label]}
                  />
                  <Text style={styles.statValue}>{stat.value}</Text>
                </View>
              ))}
            </View>

            {/* BUILDS */}
            {builds.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Builds</Text>

                {currentBuilds.map((build) => (
              <View key={build.id} style={styles.buildCard}>
                <View style={styles.buildHeader}>
                  <Text style={styles.buildTitleText}>Build</Text>
                  <Text
                  style={styles.copyButton}
                  onPress={() => handleCopy(build.id, build.buildText)}
                >
                  {copiedId === build.id ? "✅" : "📋"}
                </Text>
                </View>

                <Text>{build.buildText}</Text>
              </View>
              ))}

                <View style={styles.pagination}>
                  <Button
                    title="Anterior"
                    disabled={buildPage === 1}
                    onPress={() => setBuildPage(buildPage - 1)}
                  />
                  <Text>
                    {buildPage} / {totalBuildPages}
                  </Text>
                  <Button
                    title="Siguiente"
                    disabled={buildPage === totalBuildPages}
                    onPress={() => setBuildPage(buildPage + 1)}
                  />
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* =======================
   STYLES
======================= */
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#7F1D1D" },

  pokedexBody: {
    flex: 1,
    backgroundColor: "#B91C1C",
    padding: 12,
  },

  pokedexHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  bigLight: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#38BDF8",
    borderWidth: 4,
    borderColor: "#E0F2FE",
  },

  smallLights: {
    flexDirection: "row",
    marginLeft: 12,
    gap: 8,
  },

  smallLight: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },

  pokedexScreen: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  section: { marginBottom: 16 },

  header: { flexDirection: "row", alignItems: "center" },
  sprite: { width: 100, height: 100 },

  name: { fontSize: 24, fontWeight: "bold", textTransform: "capitalize" },
  number: { fontWeight: "bold" },

  typesContainer: { flexDirection: "row", gap: 6, marginTop: 4 },
  typeBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  typeText: { color: "#FFF", fontWeight: "bold" },

  sectionTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },

  effectivenessTitle: { fontWeight: "bold", marginTop: 6 },
  effectivenessTypes: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  effectivenessBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  effectivenessText: { color: "#FFF", fontSize: 12, fontWeight: "bold" },

  statRow: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  statLabel: { width: 120, fontWeight: "bold" },
  statBarBackground: {
    flex: 1,
    height: 12,
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
    marginHorizontal: 6,
    overflow: "hidden",
  },
  statBarFill: { height: 12, borderRadius: 8 },
  statValue: { width: 40, textAlign: "right", fontWeight: "bold" },

  buildCard: {
    backgroundColor: "#F3F4F6",
    padding: 8,
    borderRadius: 12,
    marginBottom: 8,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  buildHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 4,
  },

  buildTitleText: {
    fontWeight: "bold",
  },

  copyButton: {
    fontSize: 18,
    opacity: 0.7,
  },

});