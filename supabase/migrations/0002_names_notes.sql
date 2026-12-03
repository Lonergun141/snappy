-- Optional first names and one-line notes, written by each person with their half.
alter table public.strips add column if not exists host_name  text check (char_length(host_name)  <= 24);
alter table public.strips add column if not exists host_note  text check (char_length(host_note)  <= 80);
alter table public.strips add column if not exists guest_name text check (char_length(guest_name) <= 24);
alter table public.strips add column if not exists guest_note text check (char_length(guest_note) <= 80);
