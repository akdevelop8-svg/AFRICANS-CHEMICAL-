-- The customer provisioning function is trigger-only and must not be callable as an RPC.
REVOKE ALL ON FUNCTION public.handle_customer_auth_signup() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_customer_auth_signup() FROM anon;
REVOKE ALL ON FUNCTION public.handle_customer_auth_signup() FROM authenticated;
