-- New public tables get default privileges for anon and authenticated, so the
-- column-level grant in the previous migration did not narrow anything.
-- Reset to exactly what the app needs: signed-in users read their own row and
-- edit only the display name. Anonymous callers get nothing.
revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
