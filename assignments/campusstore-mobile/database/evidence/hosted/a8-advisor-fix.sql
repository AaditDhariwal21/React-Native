-- Hosted project only: Supabase's "auto-enable RLS" helper (an event-trigger function created
-- with the project) was executable by anon/authenticated through /rest/v1/rpc. The app never
-- needs it, so client roles lose EXECUTE. The event trigger itself keeps working (it runs as owner).
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- check
select has_function_privilege('anon', 'public.rls_auto_enable()', 'execute') as anon_can_execute,
       has_function_privilege('authenticated', 'public.rls_auto_enable()', 'execute') as authenticated_can_execute;
