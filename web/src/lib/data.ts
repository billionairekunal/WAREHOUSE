import {
  Boxes, Snowflake, Thermometer, ShoppingCart, Truck, ArrowLeftRight, FlaskConical,
  Pill, Wheat, Landmark, Cog, Fence, type LucideIcon,
} from "lucide-react";

export const STORAGE_TYPES: { name: string; short: string; icon: LucideIcon; tint: string }[] = [
  { name: "General / Dry storage", short: "Dry storage", icon: Boxes, tint: "bg-surface text-ink" },
  { name: "Cold storage", short: "Cold", icon: Snowflake, tint: "bg-surface text-ink" },
  { name: "Climate-controlled", short: "Climate", icon: Thermometer, tint: "bg-surface text-ink" },
  { name: "E-commerce fulfillment", short: "E-commerce", icon: ShoppingCart, tint: "bg-surface text-ink" },
  { name: "3PL", short: "3PL", icon: Truck, tint: "bg-surface text-ink" },
  { name: "Cross-docking", short: "Cross-dock", icon: ArrowLeftRight, tint: "bg-surface text-ink" },
  { name: "Hazmat", short: "Hazmat", icon: FlaskConical, tint: "bg-surface text-ink" },
  { name: "Pharma-grade", short: "Pharma", icon: Pill, tint: "bg-surface text-ink" },
  { name: "Food grade", short: "Food", icon: Wheat, tint: "bg-surface text-ink" },
  { name: "Bonded / SEZ", short: "Bonded", icon: Landmark, tint: "bg-surface text-ink" },
  { name: "Auto parts", short: "Auto parts", icon: Cog, tint: "bg-surface text-ink" },
  { name: "Open yard", short: "Open yard", icon: Fence, tint: "bg-surface text-ink" },
];

export const MICRO_MARKETS = [
  "Nanekarwadi (Chakan)", "Near Chakan",
  "Chakan MIDC Phase I", "Chakan MIDC Phase II", "Chakan MIDC Phase III", "Chakan MIDC Phase IV",
  "Mahalunge", "Kuruli", "Talegaon MIDC", "Bhosari MIDC", "Ranjangaon MIDC", "Sanaswadi",
  "Hinjewadi", "Pimpri-Chinchwad", "Wagholi", "Lonikand",
];

/**
 * Public centre of each area, for buyer-facing maps. Deliberately NOT worked out from the warehouses' own
 * coordinates: a fixed point per area cannot give away where any one building is.
 */
export const AREA_CENTRE: Record<string, [number, number]> = {
  "Nanekarwadi (Chakan)": [18.75, 73.85], "Near Chakan": [18.76, 73.86], "Chakan MIDC Phase I": [18.76, 73.85], "Chakan MIDC Phase II": [18.76, 73.81], "Chakan MIDC Phase III": [18.77, 73.79],
  "Chakan MIDC Phase IV": [18.79, 73.77], "Mahalunge": [18.74, 73.82], "Kuruli": [18.72, 73.86], "Talegaon MIDC": [18.75, 73.69],
  "Bhosari MIDC": [18.64, 73.83], "Ranjangaon MIDC": [18.77, 74.26], "Sanaswadi": [18.67, 74.06], "Hinjewadi": [18.59, 73.74],
  "Pimpri-Chinchwad": [18.63, 73.8], "Wagholi": [18.58, 73.98], "Lonikand": [18.62, 74.03],
};

export const LANDMARKS = ["Volkswagen", "Bajaj Auto", "Mahindra", "Mercedes-Benz", "Tata Motors", "IndoSpace"];

export const AMENITIES = [
  "CCTV", "24x7 security", "Weighbridge", "Canteen", "Driver rest room", "Racking",
  "Mezzanine", "Boundary wall", "Temperature control", "Pest control", "24x7 access", "Backup power",
];

export type Listing = {
  id: string;
  owner_id: string | null;
  status: string;
  rejection_reason: string | null;
  verified: boolean;
  name: string;
  city: string;
  micro_market: string | null;
  primary_type: string | null;
  storage_types: string[];
  building_type: string | null;
  area_total: number | null;
  area_available: number | null;
  area_min: number | null;
  description: string | null;
  dist_highway_km: number | null;
  dist_airport_km: number | null;
  dist_railway_km: number | null;
  road_width_ft: number | null;
  inside_midc: boolean;
  container_40ft: boolean;
  landmarks: string[];
  grade: string | null;
  flooring: string | null;
  clear_height_m: number | null;
  eave_height_m: number | null;
  floor_load_mt: number | null;
  docks: number | null;
  dock_levelers: boolean;
  truck_parking: number | null;
  office_sqft: number | null;
  amenities: string[];
  power_kva: number | null;
  power_backup: string | null;
  fire_safety: string | null;
  fire_noc: boolean;
  fire_noc_expiry: string | null;
  rent_psf: number | null;
  cam_psf: number | null;
  deposit_months: number | null;
  escalation_pct: number | null;
  lock_in_months: number | null;
  available_from: string | null;
  flex_enabled: boolean;
  flex_rate_pallet: number | null;
  photos: string[];
  created_at: string;
};

export const CARD_FIELDS =
  "id,name,micro_market,city,primary_type,storage_types,area_available,rent_psf,clear_height_m,docks,verified,photos,flex_enabled,inside_midc,status,amenities";

/** Everything a buyer may see of one listing. Never add address, pincode, lat, lng or documents: buyers must enquire for those. */
export const DETAIL_FIELDS =
  "id,owner_id,status,rejection_reason,verified,name,city,micro_market,primary_type,storage_types,building_type,area_total,area_available,area_min,description," +
  "dist_highway_km,dist_airport_km,dist_railway_km,road_width_ft,inside_midc,container_40ft,landmarks,grade,flooring,clear_height_m,eave_height_m," +
  "floor_load_mt,docks,dock_levelers,truck_parking,office_sqft,amenities,power_kva,power_backup,fire_safety,fire_noc,fire_noc_expiry,rent_psf,cam_psf," +
  "deposit_months,escalation_pct,lock_in_months,available_from,flex_enabled,flex_rate_pallet,photos,created_at";

export type CardListing = Pick<Listing,
  "id" | "name" | "micro_market" | "city" | "primary_type" | "storage_types" | "area_available" | "rent_psf" |
  "clear_height_m" | "docks" | "verified" | "photos" | "flex_enabled" | "inside_midc" | "status" | "amenities">;

/** Price of a property that is for sale, kept in amenities as "Sale price: ₹7.50 Crore". Undefined when it is for rent. */
const SALE = "Sale price: ";
export const isSaleEntry = (a: string) => a.startsWith(SALE);
export const salePrice = (amenities: string[] | undefined) => amenities?.find(isSaleEntry)?.slice(SALE.length);

export const FALLBACK_PHOTO = "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d";

export const img = (url: string | undefined, w = 900) =>
  !url ? `${FALLBACK_PHOTO}?w=${w}&q=70&auto=format&fit=crop`
  : url.includes("images.unsplash.com") ? `${url}?w=${w}&q=70&auto=format&fit=crop` : url;

export const sqft = (n: number | null | undefined) => (n == null ? "—" : `${n.toLocaleString("en-IN")} sq ft`);

/** ₹ in Indian short form: 1290000 → ₹12.9L, 25000000 → ₹2.5Cr */
export const inr = (n: number | null | undefined) => {
  if (n == null) return "—";
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(n >= 1e8 ? 0 : 1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
};

export const date = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

/** Monthly outgo and total cost of occupancy over lock-in, the number tenants actually compare. */
export function costBreakdown(area: number, rent: number, cam = 0, depositMonths = 0, lockIn = 0, escalation = 0) {
  const base = area * (rent + cam);
  const gst = base * 0.18;
  const monthly = base + gst;
  const deposit = area * rent * depositMonths;
  let total = 0;
  for (let m = 0; m < lockIn; m++) total += monthly * (1 + escalation / 100) ** Math.floor(m / 12);
  return { base, gst, monthly, deposit, total };
}
