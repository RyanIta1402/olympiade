export type Materi = {
  slug: string;
  /** Lokasi file relatif terhadap public/konten, misalnya "matematika/kpk.html". */
  path: string;
  subject: string;
  subjectSlug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  updatedAt: string;
  sizeKb: number;
  questions: number;
};
