-- =====================================================================
-- al-nawras-german  |  Phase 2  |  Migration 3 of 3: services seed
-- Only the two service categories the company name itself supplies.
-- No descriptions, prices, guarantees or customer rows are invented.
-- Details are added later, once the company approves them.
-- =====================================================================
begin;

insert into public.services (name, slug, short_description, description, icon, is_active, display_order)
values
  ('إبادة الحشرات', 'insect-control', null, null, 'insect', true, 1),
  ('إبادة القوارض', 'rodent-control', null, null, 'rodent', true, 2)
on conflict (slug) do nothing;

commit;
