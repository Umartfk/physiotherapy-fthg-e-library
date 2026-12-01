-- Run this script in the Supabase SQL Editor.
-- Create a PRIVATE Storage bucket named library-pdfs in Storage before uploading files.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  category text not null default 'General',
  year integer,
  description text,
  file_path text not null,
  uploaded_by uuid references auth.users(id),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.resources enable row level security;

create policy "Users can read their own profile"
on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());

create policy "Users can update their own name"
on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Authenticated users can read published resources"
on public.resources for select to authenticated using (is_published = true or public.is_admin());

create policy "Admins can insert resources"
on public.resources for insert to authenticated with check (public.is_admin() and uploaded_by = auth.uid());

create policy "Admins can update resources"
on public.resources for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins can delete resources"
on public.resources for delete to authenticated using (public.is_admin());

-- Storage object policies: private bucket; authenticated users can read files
-- only when the matching resource is published. Admins can upload/manage files.
create policy "Authenticated users can read library PDFs"
on storage.objects for select to authenticated
using (bucket_id = 'library-pdfs' and exists (
  select 1 from public.resources r
  where r.file_path = name and (r.is_published = true or public.is_admin())
));

create policy "Admins can upload library PDFs"
on storage.objects for insert to authenticated
with check (bucket_id = 'library-pdfs' and public.is_admin());

create policy "Admins can update library PDFs"
on storage.objects for update to authenticated
using (bucket_id = 'library-pdfs' and public.is_admin())
with check (bucket_id = 'library-pdfs' and public.is_admin());

create policy "Admins can delete library PDFs"
on storage.objects for delete to authenticated
using (bucket_id = 'library-pdfs' and public.is_admin());
