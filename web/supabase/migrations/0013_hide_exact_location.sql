-- Buyers see only the area. Exact address, PIN code, GPS and documents are readable only by the server
-- (service_role), which shows them to the listing's owner and to admins.
-- Run AFTER the matching website code is deployed. New columns stay private until granted here.
begin;
revoke select on public.listings from public, anon, authenticated;
grant select (
  id, owner_id, status, rejection_reason, verified, is_sample, name, city, micro_market,
  primary_type, storage_types, building_type, area_total, area_available, area_min, description,
  dist_highway_km, dist_airport_km, dist_railway_km, road_width_ft, inside_midc, container_40ft, landmarks,
  grade, flooring, clear_height_m, eave_height_m, floor_load_mt, docks, dock_levelers, truck_parking, office_sqft, amenities,
  power_kva, power_backup, fire_safety, fire_noc, fire_noc_expiry,
  rent_psf, cam_psf, deposit_months, escalation_pct, lock_in_months, available_from, flex_enabled, flex_rate_pallet,
  photos, views, created_at, updated_at
) on public.listings to anon, authenticated;
commit;
