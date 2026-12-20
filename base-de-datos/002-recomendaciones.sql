-- Lo que necesitan las Recomendaciones. Como en las demás tablas, RLS activada y sin políticas.

create table consultas (
  id uuid primary key default gen_random_uuid(),
  jugador uuid not null references jugadores on delete cascade,
  fecha timestamptz not null default now(),
  ajuste text not null check (length(ajuste) <= 200),
  recomendaciones jsonb not null check (jsonb_typeof(recomendaciones) = 'object')
);
create index consultas_del_jugador on consultas (jugador, fecha desc);
alter table consultas enable row level security;

create table descartados (
  jugador uuid not null references jugadores on delete cascade,
  plataforma text not null check (plataforma in ('steam')),
  juego bigint not null,
  fecha timestamptz not null default now(),
  primary key (jugador, plataforma, juego)
);
alter table descartados enable row level security;

-- No se liga al jugador a propósito: si borrara sus datos, tendría otras 5 consultas el mismo día.
-- `quien` es un código que no deja ver el SteamID, o 'total' para la suma de todos.
create table uso_de_ia (
  dia date not null,
  quien text not null,
  consultas int not null default 0,
  intentos int not null default 0,
  neuronas int not null default 0,
  primary key (dia, quien)
);
alter table uso_de_ia enable row level security;
