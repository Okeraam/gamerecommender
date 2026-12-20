-- Quién es cada jugador, con qué cuentas entra y la última copia de su Biblioteca.
-- RLS va activada y sin políticas en todas: la API pública de Supabase no puede leer ni escribir nada.

create table jugadores (
  id uuid primary key default gen_random_uuid(),
  alta timestamptz not null default now(),
  ultima_entrada timestamptz not null default now()
);
create index jugadores_ultima_entrada on jugadores (ultima_entrada);
alter table jugadores enable row level security;

create table cuentas (
  plataforma text not null check (plataforma in ('steam')),
  identificador text not null,
  jugador uuid not null references jugadores on delete cascade,
  primary key (plataforma, identificador),
  unique (jugador, plataforma)
);
alter table cuentas enable row level security;

create table bibliotecas (
  jugador uuid not null,
  plataforma text not null,
  juegos jsonb not null check (jsonb_typeof(juegos) = 'array'),
  leida timestamptz not null,
  -- El jugador pidió actualizarla: hay que volver a leerla aunque no tenga 24 horas.
  caducada boolean not null default false,
  primary key (jugador, plataforma),
  foreign key (jugador, plataforma) references cuentas (jugador, plataforma) on delete cascade
);
alter table bibliotecas enable row level security;
