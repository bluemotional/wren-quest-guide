create table public.guide_chapters (
  slug text primary key,
  content jsonb not null
);
alter table public.guide_chapters enable row level security;
grant select on public.guide_chapters to anon, authenticated;
create policy "Read published Northshire chapter" on public.guide_chapters
  for select to anon, authenticated using (slug = 'forever-human-northshire-en');
