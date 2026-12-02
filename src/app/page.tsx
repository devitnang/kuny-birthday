import { getGalleryData } from "@/lib/gallery";
import { getMusicTracks } from "@/lib/music";
import { BirthdayExperience } from "@/components/BirthdayExperience";

export default async function HomePage() {
  const [{ nowImages, youngImages }, musicTracks] = await Promise.all([
    getGalleryData(),
    getMusicTracks(),
  ]);

  return (
    <BirthdayExperience
      nowImages={nowImages}
      youngImages={youngImages}
      musicTracks={musicTracks}
    />
  );
}
