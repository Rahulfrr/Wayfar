export interface CoverPreset {
  id: string;
  label: string;
  region: string;
  src: string;
  alt: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: "amalfi",
    label: "Mediterranean Coast",
    region: "Italy",
    src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85",
    alt: "Warm golden dusk over cliffside coastal villages",
  },
  {
    id: "kyoto",
    label: "Autumn Temple Path",
    region: "Kyoto, Japan",
    src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85",
    alt: "Quiet stone pathway leading toward a wooden temple in autumn",
  },
  {
    id: "dolomites",
    label: "Alpine Morning",
    region: "Dolomites",
    src: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=85",
    alt: "Still mountain lake reflecting pine-covered peaks",
  },
  {
    id: "mallorca",
    label: "Balearic Cove",
    region: "Mallorca",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
    alt: "Calm turquoise shoreline bathed in morning light",
  },
  {
    id: "bigsur",
    label: "Pacific Cliffs",
    region: "California",
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85",
    alt: "Winding coastal road above ocean cliffs at sunset",
  },
];

export const COMMON_TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (ET) — New York" },
  { value: "America/Chicago", label: "Central Time (CT) — Chicago" },
  { value: "America/Denver", label: "Mountain Time (MT) — Denver" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT) — Los Angeles" },
  { value: "Europe/London", label: "Greenwich Mean Time (GMT/BST) — London" },
  { value: "Europe/Paris", label: "Central European Time (CET) — Paris / Rome" },
  { value: "Asia/Kolkata", label: "India Standard Time (IST) — Mumbai / Delhi" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST) — Tokyo" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AET) — Sydney" },
];