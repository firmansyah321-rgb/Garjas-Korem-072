export type Pangkat = 'Prada' | 'Pratu' | 'Praka' | 'Kopda' | 'Koptu' | 'Kopka' | 'Serda' | 'Sertu' | 'Serka' | 'Serma' | 'Pelda' | 'Peltu' | 'Letda' | 'Lettu' | 'Kapten';

export type Status = 'MS' | 'TMS';

export interface Participant {
  id: string;
  nrp: string;
  pangkat: Pangkat;
  nama: string;
  jenisKelamin: 'L' | 'P';
  satuan: string;
  umurKategori: string;
  nilaiA: number | null;
  nilaiB1: number | null;
  nilaiB2: number | null;
  nilaiB3: number | null;
  nilaiB4: number | null;
  nilaiB: number | null;
  nilaiAkhir: number | null;
  status: Status | null;
  waktuSelesai: number | null;
  photoUrl: string;
}

export const STANDAR_LULUS = 70;
