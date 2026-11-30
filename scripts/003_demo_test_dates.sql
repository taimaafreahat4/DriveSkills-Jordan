-- Optional sample appointments for a development project.
insert into public.theory_test_dates (id, test_date, location, start_time, end_time)
values ('11000000-0000-4000-8000-000000000001', (now() at time zone 'Asia/Amman')::date,
  'Amman - Demo theory exam', now() - interval '10 minutes', now() + interval '2 hours')
on conflict (id) do update
set test_date = excluded.test_date, start_time = excluded.start_time, end_time = excluded.end_time;

insert into public.practical_test_dates (id, test_date, location, start_time, end_time)
values ('11000000-0000-4000-8000-000000000002', (now() at time zone 'Asia/Amman')::date,
  'Amman - Demo practical exam', now() - interval '10 minutes', now() + interval '2 hours')
on conflict (id) do update
set test_date = excluded.test_date, start_time = excluded.start_time, end_time = excluded.end_time;
