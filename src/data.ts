import { Participant, Pangkat, STANDAR_LULUS } from './types';

const INITIAL_NAMES = [
  'Tri Waluyo', 'Budi Danu Asmoro', 'Kasiman', 'Nugroho Junianto', 'Kristanto',
  'Banu Setyawan', 'Achmad Syaiful Anwar', 'M. Yusron Afifudin', 'Sulistianto', 'Triyanta',
  'Rochmadi', 'Wariso', 'Rivan Prasetyo', 'Icung Gatot Atmojo', 'Cahya',
  'Bagus Setiawan', 'Tri Haryono', 'Setyo Cahyo Nugroho', 'Hendro Juniyanto', 'Dwi Pramono',
  'Suharyanto', 'Eko Didik Yulianto', 'Pipit Rispiyanto', 'Achmad So’im', 'Muhamat Samrodin',
  'Diki Kurniawan', 'Bekti Setiono', 'Ridwan Arifin', 'Arif Tri Septiawan', 'Riswanto'
];

const PANGKAT_LIST: Pangkat[] = [
  'Prada', 'Pratu', 'Praka', 'Kopda', 'Koptu', 'Kopka',
  'Serda', 'Sertu', 'Serka', 'Serma', 'Pelda', 'Peltu',
  'Letda', 'Lettu', 'Kapten'
];

const UMUR_KATEGORI = ['K-1', 'K-2', 'K-3', 'K-4'];

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateInitialData(): Participant[] {
  return Array.from({ length: 100 }).map((_, index) => {
    const nama = INITIAL_NAMES[index % INITIAL_NAMES.length];
    return {
      id: (index + 1).toString().padStart(3, '0'),
      nrp: `31${Math.floor(10000000 + Math.random() * 90000000)}`,
      pangkat: getRandomItem(PANGKAT_LIST),
      nama: `${nama}`,
      jenisKelamin: Math.random() > 0.8 ? 'P' : 'L',
      satuan: 'Korem 072/Pmk',
      umurKategori: getRandomItem(UMUR_KATEGORI),
      nilaiA: null,
      nilaiB1: null,
      nilaiB2: null,
      nilaiB3: null,
      nilaiB4: null,
      nilaiB: null,
      nilaiAkhir: null,
      status: null,
      waktuSelesai: null,
      // Generic placeholder user icon
      photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${nama.replace(' ', '')}&backgroundColor=c0aede,b6e3f4,ffdfbf`
    };
  });
}

export function simulateCompletion(participant: Participant, timestamp: number): Participant {
  const nilaiA = getRandomInt(40, 100);
  const nilaiB1 = getRandomInt(40, 100);
  const nilaiB2 = getRandomInt(40, 100);
  const nilaiB3 = getRandomInt(40, 100);
  const nilaiB4 = getRandomInt(40, 100);
  const nilaiB = Math.round((nilaiB1 + nilaiB2 + nilaiB3 + nilaiB4) / 4);
  const nilaiAkhir = Math.round((nilaiA + nilaiB) / 2);
  const status = nilaiAkhir >= STANDAR_LULUS ? 'MS' : 'TMS';

  return {
    ...participant,
    nilaiA,
    nilaiB1,
    nilaiB2,
    nilaiB3,
    nilaiB4,
    nilaiB,
    nilaiAkhir,
    status,
    waktuSelesai: timestamp
  };
}
