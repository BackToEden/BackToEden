-- The Edge Functions use the service_role (server) key. On a project created
-- with "Grant API access to new tables automatically" switched off, that role
-- gets no rights on new tables either, so every function that reads or
-- writes data failed on the live project. (Local Supabase grants them by
-- default, which is why the local tests passed.) Grant them explicitly, now
-- and for anything added later. The apps' roles (anon, authenticated) are
-- not touched: their rights stay exactly as the security migrations set them.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
