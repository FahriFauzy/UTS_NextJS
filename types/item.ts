export interface Item {
  id: number;
  gambar: string;
  deskripsi?: string;
  tanggal_pengambilan: string;

  tingkat_kematangan?: {
    id: number;
    nama: string;
  };
}