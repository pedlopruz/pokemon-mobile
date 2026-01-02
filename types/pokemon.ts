export interface PokemonBuild {
  id: number;
  buildText: string;
}

export interface Pokemon {
  id: number;
  name: string;
  pokedexNumber: number;
  spriteUrl: string;
  types: string[];
  generation: number;
  isLegendary: boolean;
  builds?: PokemonBuild[];
}
