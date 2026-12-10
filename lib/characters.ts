export type CharacterId = "galih" | "wahyu" | "sekar" | "ratri";

export type Character = {
  id: CharacterId;
  nama: string;
  kelas: string;
  minat: string;
  cerita: string;
  sapaan: string;
};

export const CHARACTERS: Character[] = [
  {
    id: "galih",
    nama: "Galih",
    kelas: "XI RPL",
    minat: "analisis data dan matematika",
    cerita:
      "Galih suka berpikir sebelum bertindak dan teliti dengan angka. Di kelas, dia sering membantu teman yang kesulitan menghitung rata-rata. Cita-citanya menjadi analis data.",
    sapaan: "Selamat datang di Statix. Aku Galih, nanti aku temani dari langkah pertama.",
  },
  {
    id: "wahyu",
    nama: "Wahyu",
    kelas: "XI TKR",
    minat: "olahraga dan pola data",
    cerita:
      "Wahyu periang dan suka bercanda, tapi serius kalau sudah bermain sepak bola. Dia senang mencari pola dari skor pertandingan, dan percaya statistik itu seperti strategi.",
    sapaan:
      "Hei! Aku Wahyu. Tombol LKPD dan Contoh Soal hanya bergerak kalau ditekan, itu normal, ya.",
  },
  {
    id: "sekar",
    nama: "Sekar",
    kelas: "XI Akuntansi",
    minat: "menulis catatan rapi",
    cerita:
      "Sekar teliti dan rapi. Catatannya berwarna dan selalu lengkap. Dia percaya angka yang rapi membuat keputusan lebih tepat, dan bercita-cita menjadi akuntan.",
    sapaan: "Tombol Mini Game adalah tempat kita belajar kurva skewness lewat 8 langkah.",
  },
  {
    id: "ratri",
    nama: "Ratri",
    kelas: "XI Multimedia",
    minat: "grafik dan desain",
    cerita:
      "Ratri terlihat cuek, tapi peduli pada temannya. Dia suka membuat grafik yang bagus dan berani bertanya kalau belum paham. Kalau ada yang kurang jelas, dia tidak segan minta diulang.",
    sapaan:
      "Tombol About berisi penjelasan singkat dan kenalan dengan kami semua. Selamat belajar!",
  },
];

export function getCharacter(id: CharacterId): Character {
  const found = CHARACTERS.find((character) => character.id === id);
  if (!found) {
    throw new Error(`Character not found: ${id}`);
  }
  return found;
}
