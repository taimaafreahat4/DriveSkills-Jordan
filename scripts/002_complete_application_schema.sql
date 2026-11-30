begin;

-- Supabase projects may disable implicit access to new public tables.
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.theory_test_dates, public.practical_test_dates,
  public.training_questions, public.final_grades to authenticated;
grant select, insert on public.theory_test_scores, public.practical_test_grades to authenticated;
grant select, insert, delete on public.user_test_selections to authenticated;

alter table public.practical_test_grades
  add column if not exists behavior_score numeric,
  alter column seatbelt_score type numeric,
  add column if not exists parking_alignment_score numeric,
  add column if not exists parking_safe_stop_score numeric,
  add column if not exists surroundings_score numeric,
  add column if not exists positioning_score numeric,
  add column if not exists lane_keeping_score numeric,
  add column if not exists turning_score numeric,
  add column if not exists sign_awareness_score numeric,
  add column if not exists traffic_aware_score numeric,
  add column if not exists ground_marks_score numeric,
  add column if not exists intersections_score numeric,
  add column if not exists normal_stop_score numeric,
  add column if not exists sudden_stop_score numeric,
  add column if not exists intersect_safety_score numeric,
  add column if not exists stop_compliance_score numeric,
  add column if not exists pedestrians_score numeric,
  add column if not exists vehicles_score numeric,
  add column if not exists road_env_score numeric,
  add column if not exists obstacles_score numeric,
  add column if not exists seat_adjust_score numeric,
  add column if not exists mirror_adjust_score numeric,
  add column if not exists start_move_score numeric,
  add column if not exists gear_score numeric,
  add column if not exists steering_score numeric,
  add column if not exists indicator_turn_score numeric,
  add column if not exists indicator_score numeric,
  add column if not exists overtake_place_score numeric,
  add column if not exists overtake_signal_score numeric,
  add column if not exists overtake_watch_score numeric,
  add column if not exists overtake_return_score numeric,
  add column if not exists reverse_look_score numeric,
  add column if not exists reverse_watch_score numeric,
  add column if not exists ai_total_score numeric,
  add column if not exists manual_total_score numeric,
  alter column total_score type numeric,
  add column if not exists face_model_raw jsonb,
  add column if not exists parking_model_raw jsonb,
  add column if not exists road_model_raw jsonb;

drop policy if exists theory_scores_insert_own on public.theory_test_scores;
create policy theory_scores_insert_own on public.theory_test_scores
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists selections_delete_own on public.user_test_selections;
create policy selections_delete_own on public.user_test_selections
  for delete to authenticated using (auth.uid() = user_id);

create or replace function public.create_driver_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone, age)
  values (
    new.id, new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    case when new.raw_user_meta_data ->> 'age' ~ '^[0-9]{1,3}$'
      then (new.raw_user_meta_data ->> 'age')::integer end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.create_driver_profile() from public, anon, authenticated;
drop trigger if exists create_driver_profile on auth.users;
create trigger create_driver_profile after insert on auth.users
  for each row execute function public.create_driver_profile();

-- Create profiles for accounts registered before this migration.
insert into public.profiles (id, email, full_name, phone, age)
select id, email, raw_user_meta_data ->> 'full_name',
  raw_user_meta_data ->> 'phone',
  case when raw_user_meta_data ->> 'age' ~ '^[0-9]{1,3}$'
    then (raw_user_meta_data ->> 'age')::integer end
from auth.users
on conflict do nothing;

commit;
