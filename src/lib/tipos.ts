export interface Registro {
  sede: string;
  fecha: string;
  hora: string;
  vigilante: string;
  operador: string;
  horaArmado: string;
  muelles: boolean;
  puertas: boolean;
  areas: boolean;
  hayNovedad: boolean;
  observaciones: string;
  fotos: string[];
}

export interface DatosInforme {
  fecha: string;
  sedes: Registro[];
  sedesAbiertas: string[];
  horaLimite: string;
  logoUrl: string;
  consecutivo: string;
}
