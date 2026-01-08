import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { generateTeamByTypesAndMegaEvolution, generateTeamTxt } from "../../logic/team-generator";
import { Pokemon } from "../../logic/pokedex";
const typeColors: Record<string, string> = {
  fire: "#EF4444",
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
  rock: "#6B7280",
  ghost: "#4338CA",
  dragon: "#7C3AED",
  dark: "#374151",
  steel: "#9CA3AF",
  fairy: "#F9A8D4",
  normal: "#D1D5DB",
};

const availableTypes = Object.keys(typeColors);

export default function GenerateTypeTeamScreen() {
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["fire"]);
  const [team, setTeam] = useState<Pokemon[]>([]);
  const [isMega, setIsMega] = useState(false);
  const [loading, setLoading] = useState(false);
  const [buildPages, setBuildPages] = useState<Record<number, number>>({});
  const [selectedBuilds, setSelectedBuilds] = useState<Record<number, number>>({});
  const BUILDS_PER_PAGE = 1;

  /* 🔥 Animación Mega Toggle */
    const megaAnim = useRef(new Animated.Value(isMega ? 1 : 0)).current;

  useEffect(() => {
    fetchTeam(selectedTypes);
  }, []);

  const fetchTeam = async (types: string[]) => {
    if (!types.length) return;
    try {
      setLoading(true);
      const data = await generateTeamByTypesAndMegaEvolution(types, isMega);

      setTeam(data);

      const pages: Record<number, number> = {};
      const selections: Record<number, number> = {};
      data.forEach((p) => {
        pages[p.id] = 1;
        if (p.builds?.length) selections[p.id] = p.builds[0].id;
      });
      setBuildPages(pages);
      setSelectedBuilds(selections);
    } catch (err) {
      console.error("Error generando equipo por tipos:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = () => {
    fetchTeam(selectedTypes);
  };

  const changeBuildPage = (pokemonId: number, delta: number, totalPages: number) => {
    setBuildPages((prev) => ({
      ...prev,
      [pokemonId]: Math.min(Math.max(1, (prev[pokemonId] || 1) + delta), totalPages),
    }));
  };

  const selectBuild = (pokemonId: number, buildId: number) => {
    setSelectedBuilds((prev) => ({ ...prev, [pokemonId]: buildId }));
  };

  const downloadTxt = async () => {
    try {
      const txtContent = await generateTeamTxt(team);

      const fileUri = `${FileSystem.documentDirectory}team.txt`;
      await FileSystem.writeAsStringAsync(fileUri, txtContent, { encoding: "utf8" });

      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error("Error generando o compartiendo el TXT:", err);
    }
  };

    /* 🎨 Interpolaciones animadas */
  const toggleMega = () => {
  const newValue = isMega ? 0 : 1;
    setIsMega(!isMega);
    Animated.timing(megaAnim, {
      toValue: newValue,
      duration: 250,
      useNativeDriver: false,
    }).start();
  };

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loading}>Generando equipo...</Text>
      </View>
    );

  return (
    <ScrollView style={styles.container}>
      {/* Selector de tipos */}
      <View style={styles.typeContainer}>
        <Text style={styles.label}>Tipos:</Text>
        {availableTypes.map((type) => (
          <TouchableOpacity
            key={type}
            onPress={() => toggleType(type)}
            style={[
              styles.typeBtn,
              selectedTypes.includes(type)
                ? { backgroundColor: typeColors[type] }
                : { backgroundColor: "#E5E7EB" },
            ]}
          >
            <Text style={{ color: selectedTypes.includes(type) ? "#FFF" : "#000", fontWeight: "bold" }}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    {/* 🔥 Toggle Mega Evolución */}
      <View style={styles.megaContainer}>
        <Text style={styles.megaLabel}>Mega Evolución</Text>

        <TouchableOpacity onPress={toggleMega} activeOpacity={0.9}>
          <Animated.View
            style={[
              styles.megaToggle,
              { backgroundColor: megaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["#E5E7EB", "#22C55E"],
              }) }
            ]}
          >
            <Animated.View
              style={[
                styles.megaKnob,
                {
                  transform: [
                    {
                      translateX: megaAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [2, 34], // mueve el knob correctamente
                      }),
                    },
                  ],
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>

        <Text style={styles.megaStatus}>{isMega ? "Activada" : "Desactivada"}</Text>
      </View>

      <TouchableOpacity style={styles.generateBtnBig} onPress={handleGenerate}>
        <Text style={styles.generateText}>Generar Equipo</Text>
      </TouchableOpacity>      

      {/* Botón descarga */}
      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}

      {/* Lista de Pokémon */}
      {team.map((pokemon) => {
        const totalBuildPages = Math.ceil((pokemon.builds?.length || 0) / BUILDS_PER_PAGE);
        const page = buildPages[pokemon.id] || 1;
        const start = (page - 1) * BUILDS_PER_PAGE;
        const currentBuilds = pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];

        return (
          <View key={pokemon.id} style={styles.card}>
            <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>

            <View style={styles.types}>
              {pokemon.types.map((type) => (
                <View key={type} style={[styles.typeBadge, { backgroundColor: typeColors[type] }]}>
                  <Text style={styles.typeText}>{type}</Text>
                </View>
              ))}
            </View>

            <Text>Generación: {pokemon.generation}</Text>
            <Text>Legendario: {pokemon.isLegendary ? "Sí" : "No"}</Text>

            {currentBuilds.map((build) => (
              <TouchableOpacity
                key={build.id}
                style={[
                  styles.buildCard,
                  selectedBuilds[pokemon.id] === build.id && styles.buildSelected,
                ]}
                onPress={() => selectBuild(pokemon.id, build.id)}
              >
                <Text>{selectedBuilds[pokemon.id] === build.id ? "* " : ""}{build.buildText}</Text>
              </TouchableOpacity>
            ))}

            {pokemon.builds && pokemon.builds.length > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={page === 1}
                  onPress={() => changeBuildPage(pokemon.id, -1, totalBuildPages)}
                >
                  <Text style={styles.pageBtn}>Anterior</Text>
                </TouchableOpacity>
                <Text>{page}/{totalBuildPages}</Text>
                <TouchableOpacity
                  disabled={page === totalBuildPages}
                  onPress={() => changeBuildPage(pokemon.id, 1, totalBuildPages)}
                >
                  <Text style={styles.pageBtn}>Siguiente</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}

      {/* Botón final de descarga */}
      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#7F1D1D", padding: 12 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loading: { color: "#FFF", marginTop: 12, fontSize: 16 },

  typeContainer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginBottom: 12 },
  label: { color: "#FFF", fontWeight: "bold", marginRight: 6 },
  typeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, margin: 2 },
  generateBtn: { backgroundColor: "#000", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginLeft: 6 },
  generateText: { color: "#FFF", fontWeight: "bold" },

  megaContainer: {
    backgroundColor: "#991B1B",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginVertical: 12,
  },
  megaLabel: { color: "#FFF", fontWeight: "bold", marginBottom: 8 },
  megaToggle: {
    width: 64,
    height: 32,
    borderRadius: 20,
    padding: 2,
    justifyContent: "center",
  },
  megaKnob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF",
  },
  megaStatus: { color: "#FFF", marginTop: 6 },

  generateBtnBig: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 14,
    marginVertical: 12,
  },
  card: {
    backgroundColor: "#EF4444",
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#000",
    alignItems: "center",
  },
  sprite: { width: 100, height: 100 },
  name: { fontSize: 22, fontWeight: "bold", color: "#FFF", textTransform: "capitalize" },
  number: { color: "#FFF" },

  types: { flexDirection: "row", gap: 6, marginVertical: 6, flexWrap: "wrap" },
  typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  typeText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },

  buildCard: { backgroundColor: "#F3F4F6", borderRadius: 10, padding: 8, marginTop: 8, width: "100%" },
  buildSelected: { borderWidth: 2, borderColor: "#000" },

  pagination: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 8 },
  pageBtn: { fontWeight: "bold", color: "#FFF" },

  downloadBtn: { backgroundColor: "#000", padding: 14, borderRadius: 12, marginVertical: 24 },
  downloadText: { color: "#FFF", textAlign: "center", fontSize: 16 },
});
