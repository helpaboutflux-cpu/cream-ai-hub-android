// Supabase Edge Function: delete-account
// LK 계정 Android 앱의 인라인 "계정 탈퇴" 가 호출한다.
//
//   POST /functions/v1/delete-account
//   Authorization: Bearer <사용자 access_token>
//   Content-Type: application/json
//   { "confirmEmail": "<본인 이메일>" }
//
// 동작:
//   1. Authorization JWT 로 auth.getUser() 검증 (본인 확인)
//   2. confirmEmail 이 로그인한 사용자의 이메일과 대소문자 무시 일치하는지 확인
//   3. service_role 클라이언트로 public.user_sync_data 의 본인 행 삭제
//      (+ 남아 있을 수 있는 사용자 데이터 표 정리)
//   4. auth.admin.deleteUser(user.id) 로 auth.users 계정 삭제
//
// service_role 키는 이 Edge Function 의 서버 환경변수(SUPABASE_SERVICE_ROLE_KEY)에만 있다.
// 클라이언트(APK)에는 절대 넣지 않는다.
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

function isMissingTable(error: { code?: string | null; message?: string | null } | null): boolean {
  if (!error) return false;
  const msg = String(error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" || error.code === "PGRST205" ||
    msg.includes("does not exist") || msg.includes("could not find the table")
  );
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (!supabaseUrl || !serviceRoleKey) return json({ error: "server_not_configured" }, 500);

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "missing_authorization" }, 401);

  // 1) 요청 JWT 로 본인 확인
  const userClient: SupabaseClient = createClient(supabaseUrl, anonKey || serviceRoleKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  const user = userData?.user ?? null;
  if (userError || !user || !user.email) return json({ error: "invalid_token" }, 401);

  // 2) confirmEmail 일치 확인
  let body: { confirmEmail?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const confirmEmail = String(body.confirmEmail ?? "").trim().toLowerCase();
  const ownEmail = user.email.trim().toLowerCase();
  if (!confirmEmail || confirmEmail !== ownEmail) return json({ error: "email_mismatch" }, 400);

  // 3) service_role 로 본인 데이터 삭제
  const admin: SupabaseClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: syncError } = await admin.from("user_sync_data").delete().eq("user_id", user.id);
  if (syncError && !isMissingTable(syncError)) {
    console.error("delete-account: user_sync_data delete failed", syncError.code);
    return json({ error: "sync_data_delete_failed" }, 500);
  }

  // auth.users 삭제 시 on delete cascade 로 대부분 정리되지만, 남아 있을 수 있는 표도 한 번 더 정리한다.
  for (const table of ["user_sessions", "oauth_grants", "notifications", "notification_prefs", "oauth_codes"]) {
    const { error } = await admin.from(table).delete().eq("user_id", user.id);
    if (error && !isMissingTable(error)) console.error(`delete-account: ${table} cleanup failed`, error.code);
  }

  // 4) 계정 삭제
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("delete-account: deleteUser failed", deleteError.status ?? "", deleteError.message ?? "");
    return json({ error: "account_delete_failed" }, 500);
  }

  return json({ ok: true, deleted: true }, 200);
});
