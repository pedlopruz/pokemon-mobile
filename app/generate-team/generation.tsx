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
  Alert
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  generateTeamTxt,
  generateTeamByGenerationAnMegaEvolution,
  analyzeTeamTypes,
  analyzeTeamStats,
} from "../../logic/team-generator";

import { Pokemon } from "../../logic/pokedex";
import { TeamAnalysis } from "../../components/TeamAnalysis";
import { TeamStatsProfile } from "../../components/TeamStatsProfile";
import { saveTeam } from "../../logic/team-saves";
/* 🎨 Colores por generación */
const generationColors: Record<number, string> = {
  1: "#EF4444",
  2: "#3B82F6",
  3: "#22C55E",
  4: "#FBBF24",
  5: "#A855F7",
  6: "#EC4899",
  7: "#F97316",
  8: "#06B6D4",
  9: "#D1D5DB",
};

const availableGenerations = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const typeColors: Record<string, string> = {
  fire: "#f51111ff",
  water: "#3B82F6",
  grass: "#22C55E",
  electric: "#FACC15",
  ice: "#67E8F9",
  fighting: "#ea580cff",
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

export default function GenerateGenerationTeamScreen() {
  const [selectedGens, setSelectedGens] = useState<number[]>([1]);
  const [team, setTeam] = useState<Pokemon[]>([]);
  const [isMega, setIsMega] = useState(false);
  const [teamSize, setTeamSize] = useState(6);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const [buildPages, setBuildPages] = useState<Record<number, number>>({});
  const [selectedBuilds, setSelectedBuilds] = useState<Record<number, number>>({});
  const BUILDS_PER_PAGE = 1;

  /* 🔥 Animaciones */
  const megaAnim = useRef(new Animated.Value(isMega ? 1 : 0)).current;
  const sizeAnim = useRef(new Animated.Value(teamSize)).current;

  /* 🔄 Generar equipo */
  const fetchTeam = async (gens: number[]) => {
    if (!gens.length) return;

    try {
      setLoading(true);

      const data = await generateTeamByGenerationAnMegaEvolution(
        gens,
        isMega,
        teamSize
      );

      setTeam(data);

      const pages: Record<number, number> = {};
      const selections: Record<number, number> = {};

      data.forEach((p) => {
        pages[p.id] = 1;
        if (p.builds?.length) selections[p.id] = p.builds[0].id;
      });

      setBuildPages(pages);
      setSelectedBuilds(selections);
    } catch (error) {
      console.error("Error generando equipo por generación:", error);
    } finally {
      setLoading(false);
    }
  };

  /* 🔁 Reacciones */
  useEffect(() => {
    fetchTeam(selectedGens);
  }, [selectedGens, isMega, teamSize]);

  useEffect(() => {
    Animated.timing(megaAnim, {
      toValue: isMega ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isMega]);

  useEffect(() => {
    Animated.spring(sizeAnim, {
      toValue: teamSize,
      useNativeDriver: false,
    }).start();
  }, [teamSize]);

  /* 🎛️ Acciones */
  const toggleGeneration = (gen: number) => {
    setSelectedGens((prev) =>
      prev.includes(gen)
        ? prev.filter((g) => g !== gen)
        : [...prev, gen].sort((a, b) => a - b)
    );
  };

  const toggleMega = () => {
    setIsMega((prev) => !prev);
  };

  const changeBuildPage = (
    pokemonId: number,
    delta: number,
    totalPages: number
  ) => {
    setBuildPages((prev) => ({
      ...prev,
      [pokemonId]: Math.min(
        Math.max(1, (prev[pokemonId] || 1) + delta),
        totalPages
      ),
    }));
  };

  const selectBuild = (pokemonId: number, buildId: number) => {
    setSelectedBuilds((prev) => ({ ...prev, [pokemonId]: buildId }));
  };

  const downloadTxt = async () => {
    try {
      const txtContent = await generateTeamTxt(team);
      const fileUri = `${FileSystem.documentDirectory}team.txt`;
      await FileSystem.writeAsStringAsync(fileUri, txtContent, {
        encoding: "utf8",
      });
      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error("Error generando o compartiendo el TXT:", err);
    }
  };

  const handleSaveTeam = async () => {
    try {
      const ahora = new Date();
      const opciones = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      } as const;
      let name = `Equipo ${ahora.toLocaleString('es-ES', opciones)}`;
      
      await saveTeam(team, name);
      setSaved(true);
      Alert.alert("Equipo guardado", "Tu equipo se ha guardado correctamente.");
    } catch (err) {
      console.error("Error guardando equipo:", err);
      Alert.alert("Error", "No se pudo guardar el equipo.");
    }
  };
  

  /* ⏳ Loading */
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loading}>
          Generando equipo por generación...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
    >
      {/* Selector generaciones */}
      <View style={styles.genContainer}>
        <Text style={styles.label}>Generaciones:</Text>
        {availableGenerations.map((gen) => (
          <TouchableOpacity
            key={gen}
            onPress={() => toggleGeneration(gen)}
            style={[
              styles.genBtn,
              {
                backgroundColor: selectedGens.includes(gen)
                  ? generationColors[gen]
                  : "#E5E7EB",
              },
            ]}
          >
            <Text
              style={{
                color: selectedGens.includes(gen) ? "#FFF" : "#000",
                fontWeight: "bold",
              }}
            >
              Gen {gen}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Toggle Mega */}
      <View style={styles.megaContainer}>
        <Text style={styles.megaLabel}>Mega Evolución</Text>

        <TouchableOpacity onPress={toggleMega}>
          <Animated.View
            style={[
              styles.megaToggle,
              {
                backgroundColor: megaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["#E5E7EB", "#22C55E"],
                }),
              },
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
                        outputRange: [2, 34],
                      }),
                    },
                  ],
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>

        <Text style={styles.megaStatus}>
          {isMega ? "Activada" : "Desactivada"}
        </Text>
      </View>

      {/* Tamaño equipo */}
      <View style={styles.sizeContainer}>
        <Text style={styles.sizeLabel}>Tamaño del equipo</Text>
        <View style={styles.sizeControls}>
          <TouchableOpacity
            disabled={teamSize === 2}
            onPress={() => setTeamSize((s) => Math.max(2, s - 1))}
          >
            <Text style={styles.sizeBtn}>−</Text>
          </TouchableOpacity>

          <Animated.Text style={styles.sizeValue}>
            {teamSize}
          </Animated.Text>

          <TouchableOpacity
            disabled={teamSize === 6}
            onPress={() => setTeamSize((s) => Math.min(6, s + 1))}
          >
            <Text style={styles.sizeBtn}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Análisis */}
      {team.length > 0 && (
        <>
          <TeamAnalysis data={analyzeTeamTypes(team)} teamSize={teamSize} />
          <TeamStatsProfile data={analyzeTeamStats(team)} />
        </>
      )}

      {/* Guardar */}
                <TouchableOpacity
                  style={[styles.saveBtn, saved && styles.saveBtnDisabled]}
                  onPress={handleSaveTeam}
                  disabled={saved}
                >
                  <Text style={styles.saveText}>
                    {saved ? "Equipo guardado ✔" : "Guardar equipo"}
                  </Text>
                </TouchableOpacity>

      {/* Descargar */}
      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}

      {/* Lista Pokémon */}
      {team.map((pokemon) => {
        const totalBuildPages = Math.ceil(
          (pokemon.builds?.length || 0) / BUILDS_PER_PAGE
        );
        const page = buildPages[pokemon.id] || 1;
        const start = (page - 1) * BUILDS_PER_PAGE;
        const currentBuilds =
          pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];

        return (
          <View key={pokemon.id} style={styles.card}>
            <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>
            <View style={styles.types}>
                          {pokemon.types.map((type) => (
                            <View
                              key={type}
                              style={[
                                styles.typeBadge,
                                { backgroundColor: typeColors[type] },
                              ]}
                            >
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
                  selectedBuilds[pokemon.id] === build.id &&
                    styles.buildSelected,
                ]}
                onPress={() => selectBuild(pokemon.id, build.id)}
              >
                <Text>{build.buildText}</Text>
                {/* Pokeball al seleccionar */}
                    {selectedBuilds[pokemon.id] === build.id && (
                        <Image
                          source={{
                            uri: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png",
                          }}
                          style={styles.pokeballIcon}
                                  />
                )}
              </TouchableOpacity>
            ))}

            {pokemon.builds && pokemon.builds.length > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={page === 1}
                  onPress={() =>
                    changeBuildPage(pokemon.id, -1, totalBuildPages)
                  }
                >
                  <Text style={styles.pageBtn}>Anterior</Text>
                </TouchableOpacity>
                <Text>
                  {page}/{totalBuildPages}
                </Text>
                <TouchableOpacity
                  disabled={page === totalBuildPages}
                  onPress={() =>
                    changeBuildPage(pokemon.id, 1, totalBuildPages)
                  }
                >
                  <Text style={styles.pageBtn}>Siguiente</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}
      </ScrollView>
  </SafeAreaView>
  );
}

/* 🎨 ESTILOS */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#7F1D1D", padding: 12 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loading: { color: "#FFF", marginTop: 12, fontSize: 16 },

  genContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 12,
  },
  label: { color: "#FFF", fontWeight: "bold", marginRight: 6 },
  genBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    margin: 2,
  },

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

  sizeContainer: {
    backgroundColor: "#991B1B",
    padding: 14,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  sizeLabel: { color: "#FFF", fontWeight: "bold", marginBottom: 6 },
  sizeControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  sizeBtn: { fontSize: 28, color: "#FFF", fontWeight: "bold" },
  sizeValue: { fontSize: 22, color: "#FDE68A", fontWeight: "bold" },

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
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    textTransform: "capitalize",
  },
  number: { color: "#FFF" },

  buildCard: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    width: "100%",
  },
  buildSelected: { borderWidth: 2, borderColor: "#000" },

  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 8,
  },
  pageBtn: { fontWeight: "bold", color: "#FFF" },

  downloadBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 12,
    marginVertical: 24,
  },
  downloadText: { color: "#FFF", textAlign: "center", fontSize: 16 },
  types: { flexDirection: "row", gap: 6, marginVertical: 6, flexWrap: "wrap" },
  typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  typeText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },

  pokeballIcon: {
    width: 30,
    height: 30,
    position: "absolute",
    top: 5,
    right: 5,
  },

    saveBtn: {
    backgroundColor: "#22C55E",
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },

  saveBtnDisabled: {
    backgroundColor: "#86EFAC",
  },

  saveText: {
    color: "#000",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  safe: {
  flex: 1,
  backgroundColor: "#7F1D1D",
},

scrollContent: {
  paddingBottom: 40, // espacio extra para botones del sistema
},

});
