export interface ChannelAsset {
  file: string;
  name: string;
  uri: string;
}

const CHANNEL_IMAGE_FILES = [
  '1_dna777.png',
  '2_dan777.webp',
  '3_8278.jpg',
  '4_ketua.jpg',
  '5_DF.webp',
  '6_SuHu777.jpg',
  '7_3178.png',
  '8_luxuryrp.jpg',
  '9_y89.jpg',
  '10_8888.jpg',
  '11_Kakrp.jpg',
  '12_8218.jpg',
  '13_8768.jpg',
  '14_8658.jpg',
  '15_SP.jpg',
  '16_8638.jpg',
  '17_JT.jpg',
] as const;

function nameFromFile(file: string): string {
  return file.replace(/^\d+_/, '').replace(/\.[^.]+$/, '');
}

export const CHANNEL_ASSETS: ChannelAsset[] = CHANNEL_IMAGE_FILES.map((file) => ({
  file,
  name: nameFromFile(file),
  uri: `/channels/${file}`,
}));
