import { redirect } from "next/navigation"

import { isAdminEmail } from "@/lib/admin/config"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function requireAdminUser() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect("/admin/login")
  }

  return user
}
