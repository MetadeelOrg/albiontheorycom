create table public.contact_submissions (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  messenger_id text not null,
  service text not null,
  message text not null,
  os_type text,
  country text,
  city text,
  ip inet
);

create table public.job_applications (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  linkedin text not null,
  role text not null,
  cv_filename text not null,
  cv_data bytea not null check (octet_length(cv_data) between 1 and 3145728),
  os_type text,
  country text,
  city text,
  ip inet
);

alter table public.contact_submissions enable row level security;
alter table public.job_applications enable row level security;
revoke all on public.contact_submissions, public.job_applications from anon, authenticated;
grant select, insert on public.contact_submissions, public.job_applications to service_role;
