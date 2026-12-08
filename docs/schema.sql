-- Optional Neon tables for /api/report and /api/newsletter.
create table if not exists reports (
  id bigserial primary key, kind text not null, stage int, place text, body text,
  seen_on date, email text, photo text, received timestamptz default now(),
  status text default 'new' -- new | accepted | rejected | fixed
);
create table if not exists subscribers (email text primary key, created timestamptz default now());
