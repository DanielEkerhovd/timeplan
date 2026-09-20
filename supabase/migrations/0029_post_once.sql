-- «Uka er postet» skrevet ned, i stedet for utledet.
--
-- Klokka postet uka på nytt hver gang den festede posten sto på en annen uke
-- enn den den siktet på — og da med ping. Én manuell post på feil uke, og laget
-- fikk en ping til fem minutter senere. Nå står det hvilken uke som sist ble
-- annonsert, og den annonseres én gang.
alter table public.discord_schedules
  add column if not exists last_post_week date;

comment on column public.discord_schedules.last_post_week is
  'Mandagen i uka som sist ble annonsert av den planlagte posten. Bare serveren skriver den.';
