import type { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export async function signOut(queryClient: QueryClient) {
  await queryClient.cancelQueries();
  queryClient.clear();
  await supabase.auth.signOut();
}
