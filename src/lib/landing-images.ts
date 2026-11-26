export interface EditorialImageAsset {
  src: string;
  alt: string;
  location: string;
  coordinates?: string;
}

export const LANDING_IMAGES: Record<
  "hero" | "countdownBackdrop" | "bucketListMain" | "bucketListDetail" | "memoryOne" | "memoryTwo" | "memoryThree",
  EditorialImageAsset
> = {
  hero: {
    src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=2200&q=85",
    alt: "Warm golden dusk over coastal cliffside villages along the Mediterranean sea",
    location: "Cinque Terre, Italy",
    coordinates: "44.1461° N, 9.6439° E",
  },
  countdownBackdrop: {
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85",
    alt: "Calm turquoise shoreline bathed in early morning coastal light",
    location: "Mallorca, Balearic Islands",
    coordinates: "39.6953° N, 3.0176° E",
  },
  bucketListMain: {
    src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    alt: "Quiet stone pathway leading toward a traditional wooden temple surrounded by autumn foliage",
    location: "Kyoto, Japan",
    coordinates: "35.0116° N, 135.7681° E",
  },
  bucketListDetail: {
    src: "https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=900&q=85",
    alt: "Morning mist drifting across forested mountain ridges at sunrise",
    location: "Arashiyama Hills",
  },
  memoryOne: {
    src: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=85",
    alt: "Whitewashed terrace overlooking the deep blue Aegean sea at late afternoon",
    location: "Oia, Santorini",
  },
  memoryTwo: {
    src: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=85",
    alt: "Still alpine lake reflecting pine-covered mountains under clear morning air",
    location: "Lake Braies, Dolomites",
  },
  memoryThree: {
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85",
    alt: "Winding coastal road above dramatic ocean cliffs at sunset",
    location: "Big Sur, California",
  },
};