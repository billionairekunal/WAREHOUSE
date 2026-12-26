import { Footer } from "@/components/Footer";
import { HomeView } from "@/components/HomeView";
import { ListingCard } from "@/components/ListingCard";
import type { CardListing } from "@/lib/data";
import { findListings } from "@/lib/listings";

/** Home: the same for everyone, so it is made once per language and remade when a listing changes. */
export default async function Home() {
  const listings = ((await findListings({})) ?? []) as CardListing[];
  return (
    <>
      <HomeView cards={listings.map((l, i) => ({ id: l.id, types: l.storage_types, flex: l.flex_enabled, node: <ListingCard l={l} priority={i < 4} /> }))} />
      <Footer />
    </>
  );
}
