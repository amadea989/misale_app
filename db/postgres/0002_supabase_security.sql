-- =====================================================================
-- Misale migration 0002: Supabase auth links, row-level security, grants
-- Run on Supabase only (needs the auth schema and the anon/authenticated
-- roles). Directus connects with its own database role (misale_admin),
-- which bypasses RLS; editor permissions are enforced inside Directus,
-- scoped by diocese (calendar_id / diocese_id columns).
-- =====================================================================
set search_path = misale, public;

alter table profiles      add constraint profiles_auth_fk
  foreign key (user_id) references auth.users(id) on delete cascade;

-- Content is public once approved; the API only ever sees approved rows.
alter table prayers               enable row level security;
alter table prayer_translations   enable row level security;
alter table saints                enable row level security;
alter table saint_translations    enable row level security;
alter table celebrations          enable row level security;
alter table celebration_translations enable row level security;
alter table novenas               enable row level security;
alter table announcements         enable row level security;
alter table diocese_events        enable row level security;
alter table liturgical_days       enable row level security;
alter table bible_versions        enable row level security;
alter table bible_verses          enable row level security;

create policy read_approved on prayers               for select using (status = 'approved');
create policy read_approved on prayer_translations   for select using (status = 'approved');
create policy read_approved on saints                for select using (status = 'approved');
create policy read_approved on saint_translations    for select using (status = 'approved');
create policy read_approved on celebrations          for select using (status = 'approved');
create policy read_approved on celebration_translations for select using (status = 'approved');
create policy read_approved on novenas               for select using (status = 'approved');
create policy read_live     on announcements         for select
  using (status = 'approved' and publish_at <= now() and (expires_at is null or expires_at > now()));
create policy read_approved on diocese_events        for select using (status = 'approved');
create policy read_all      on liturgical_days       for select using (true);
create policy read_approved on bible_versions        for select using (status = 'approved');
create policy read_approved_version on bible_verses  for select
  using (exists (select 1 from bible_versions v where v.id = version_id and v.status = 'approved'));

-- User data: owner only.
alter table profiles        enable row level security;
alter table bookmarks       enable row level security;
alter table reminders       enable row level security;
alter table novena_progress enable row level security;
alter table push_devices    enable row level security;   -- no policies: Edge Function (service role) only

create policy own_profile on profiles        for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_rows    on bookmarks       for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_rows    on reminders       for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_rows    on novena_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant usage on schema misale to anon, authenticated;
-- Only lookup tables, RLS-protected tables and the filtered views are
-- exposed. Child tables (prayer_parts, readings, novena_days, …) are not:
-- the web app reads them through views or the same SQLite packs as phones.
grant select on languages, liturgical_colors, seasons, celebration_ranks, calendars,
                dioceses, diocese_translations, bible_books, bible_book_names,
                offices, office_translations, prayer_categories, prayer_category_translations,
                prayers, prayer_translations, saints, saint_translations,
                celebrations, celebration_translations, novenas, announcements,
                announcement_translations, diocese_events, diocese_event_translations,
                liturgical_days, bible_versions, bible_verses, content_packs,
                v_prayers_published, v_liturgical_days, v_reading_text
  to anon, authenticated;
grant select on profiles, bookmarks, reminders, novena_progress to authenticated;
grant insert, update, delete on profiles, bookmarks, reminders, novena_progress to authenticated;
revoke all on push_devices, content_changes, pack_releases, manifests from anon, authenticated;
