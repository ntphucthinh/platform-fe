export interface ISurfacePalette {
  subtle: string;
  raised: string;
  input: string;
  borderStrong: string;
}

declare module "@mui/material/styles" {
  interface Palette {
    surface: ISurfacePalette;
  }

  interface PaletteOptions {
    surface?: ISurfacePalette;
  }
}
