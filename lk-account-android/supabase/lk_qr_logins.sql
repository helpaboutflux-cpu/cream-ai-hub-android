-- ============================================================
-- LK 계정 웹 QR 로그인(lkid://login?approve=XXXXXXXX) 서버 승인 채널
-- 프로젝트: soft-hub (dgqagaiaykmrmmyxqtol) · 2027-01-02
-- ------------------------------------------------------------
-- 흐름
--   1) PC 브라우저  lk_qr_create()  -> { code, poll_secret, expires_at }
--      · 코드: 혼동 문자(I,O,0,1)를 뺀 32자 알파벳의 8자리 (예: 2MT94LQF)
--      · poll_secret: 24바이트 난수(hex 48자) — 만드는 브라우저에만 반환,
--        DB 에는 SHA-256 해시만 저장한다. 코드만 알아서는 소비할 수 없다.
--      · 3분 만료. IP당 10분 30회 / 전체 10분 400회 속도 제한.
--   2) 휴대폰 LK 계정 앱  lk_qr_peek(code)  -> 승인 전 상태·요청 기기 라벨 확인
--      lk_qr_approve(code)  -> 로그인된 사용자의 JWT(Authorization: Bearer) 필수
--      · auth.uid() 가 있어야 하고, pending + 미만료 행만 approved 로 바꾼다.
--      · approved_user_id = auth.uid() 기록. 사용자당 5분 20회 제한.
--   3) PC 브라우저  2.5초마다 lk_qr_consume(code, poll_secret) 폴링
--      · approved 행을 소비하는 그 트랜잭션 안에서 approved_user_id 의
--        '독립된 새 세션'(auth.sessions + auth.refresh_tokens)을 만들어
--        refresh_token 을 딱 한 번만 돌려주고(status='consumed') 행을 잠근다.
--      · PC 는 그 refresh_token 을 /auth/v1/token?grant_type=refresh_token 으로
--        교환해 자기만의 access_token/refresh_token 세션을 갖는다.
--      · 휴대폰 세션의 토큰은 전혀 저장·이용하지 않는다 → refresh 토큰 회전 충돌 없음.
--   4) lk_qr_cancel(code, poll_secret): PC 가 코드를 새로 만들거나 닫을 때 pending 취소
--
-- 보안
--   · public.lk_qr_logins: RLS 켜기 + 정책 0 + anon/authenticated 테이블 권한 전부 회수
--     (직접 SELECT/INSERT/UPDATE/DELETE 불가, SECURITY DEFINER 함수로만 접근)
--   · 모든 함수 SECURITY DEFINER + search_path = public, extensions 고정
--   · 잘못된 poll_secret 8회면 해당 코드를 denied 로 폐기
--   · 만료 30분 지난 행은 생성 시 기회적으로 삭제
-- ============================================================

create table if not exists public.lk_qr_logins (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  poll_secret_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'consumed', 'expired', 'denied')),
  requester_label text,
  requester_ua text,
  requester_ip text,
  approved_user_id uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  consumed_at timestamptz,
  session_id uuid,
  consume_attempts integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '3 minutes')
);

create index if not exists lk_qr_logins_expires_idx on public.lk_qr_logins (expires_at);
create index if not exists lk_qr_logins_created_idx on public.lk_qr_logins (created_at);

alter table public.lk_qr_logins enable row level security;

revoke all on table public.lk_qr_logins from public;
revoke all on table public.lk_qr_logins from anon;
revoke all on table public.lk_qr_logins from authenticated;

-- ------------------------------------------------------------
-- 1) PC: 승인 코드 생성
-- ------------------------------------------------------------
create or replace function public.lk_qr_create(p_label text default null, p_ua text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_alpha constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
  v_secret text;
  v_bytes bytea;
  v_headers jsonb;
  v_ip text;
  v_label text;
  v_ua text;
  r public.lk_qr_logins;
  i int;
  j int;
  v_ok boolean := false;
begin
  v_headers := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  v_ip := nullif(left(btrim(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1)), 64), '');
  v_label := nullif(left(btrim(regexp_replace(coalesce(p_label, ''), '[^가-힣A-Za-z0-9 .()·_-]', '', 'g')), 40), '');
  v_ua := nullif(left(btrim(regexp_replace(coalesce(p_ua, ''), '[^ -~]', '', 'g')), 200), '');

  -- 기회적 정리: 만료된 지 30분 넘은 행 삭제
  delete from public.lk_qr_logins where expires_at < now() - interval '30 minutes';

  if (select count(*) from public.lk_qr_logins where created_at > now() - interval '10 minutes') >= 400 then
    raise exception 'rate_limited';
  end if;
  if v_ip is not null and (
    select count(*) from public.lk_qr_logins
    where requester_ip = v_ip and created_at > now() - interval '10 minutes'
  ) >= 30 then
    raise exception 'rate_limited';
  end if;

  v_secret := encode(extensions.gen_random_bytes(24), 'hex');

  for i in 1..10 loop
    v_bytes := extensions.gen_random_bytes(8);
    v_code := '';
    for j in 0..7 loop
      v_code := v_code || substr(v_alpha, (get_byte(v_bytes, j) & 31) + 1, 1);
    end loop;
    begin
      insert into public.lk_qr_logins (code, poll_secret_hash, requester_label, requester_ua, requester_ip, expires_at)
      values (
        v_code,
        encode(extensions.digest(v_secret, 'sha256'), 'hex'),
        v_label,
        v_ua,
        v_ip,
        now() + interval '3 minutes'
      )
      returning * into r;
      v_ok := true;
      exit;
    exception when unique_violation then
      -- 코드가 겹치면 다시 만든다.
    end;
  end loop;

  if not v_ok then
    raise exception 'server_busy';
  end if;

  return jsonb_build_object(
    'status', 'pending',
    'code', r.code,
    'poll_secret', v_secret,
    'expires_at', r.expires_at
  );
end;
$$;

-- ------------------------------------------------------------
-- 2a) 휴대폰: 승인 전 코드 상태 확인 (비밀이 아닌 최소 정보만)
-- ------------------------------------------------------------
create or replace function public.lk_qr_peek(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text;
  r public.lk_qr_logins;
begin
  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v_code) <> 8 then
    return jsonb_build_object('status', 'invalid');
  end if;
  select * into r from public.lk_qr_logins where code = v_code;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  if r.expires_at <= now() and r.status in ('pending', 'approved') then
    return jsonb_build_object('status', 'expired');
  end if;
  return jsonb_build_object(
    'status', r.status,
    'expires_at', r.expires_at,
    'requester_label', r.requester_label
  );
end;
$$;

-- ------------------------------------------------------------
-- 2b) 휴대폰: 로그인된 사용자가 요청 승인
-- ------------------------------------------------------------
create or replace function public.lk_qr_approve(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_code text;
  r public.lk_qr_logins;
  v_email text;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v_code) <> 8 then
    raise exception 'not_found';
  end if;

  if (select count(*) from public.lk_qr_logins
      where approved_user_id = v_uid and approved_at > now() - interval '5 minutes') >= 20 then
    raise exception 'rate_limited';
  end if;

  select * into r from public.lk_qr_logins where code = v_code for update;
  if not found then
    raise exception 'not_found';
  end if;

  if r.expires_at <= now() then
    if r.status in ('pending', 'approved') then
      update public.lk_qr_logins set status = 'expired' where id = r.id;
    end if;
    raise exception 'expired';
  end if;

  if r.status <> 'pending' then
    raise exception 'not_pending';
  end if;

  update public.lk_qr_logins
     set status = 'approved', approved_user_id = v_uid, approved_at = now()
   where id = r.id;

  select email into v_email from auth.users where id = v_uid;

  return jsonb_build_object(
    'status', 'approved',
    'code', r.code,
    'expires_at', r.expires_at,
    'email', coalesce(v_email, '')
  );
end;
$$;

-- ------------------------------------------------------------
-- 3) PC: 승인 결과 소비 — 승인된 사용자의 독립 세션을 1회만 발급
-- ------------------------------------------------------------
create or replace function public.lk_qr_consume(p_code text, p_poll_secret text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_alpha constant text := 'abcdefghijklmnopqrstuvwxyz0123456789';
  v_code text;
  v_hash text;
  v_uid uuid;
  v_sid uuid;
  v_tok text;
  v_bytes bytea;
  i int;
  r public.lk_qr_logins;
begin
  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v_code) <> 8 or coalesce(p_poll_secret, '') = '' then
    return jsonb_build_object('status', 'invalid');
  end if;

  v_hash := encode(extensions.digest(p_poll_secret, 'sha256'), 'hex');

  select * into r from public.lk_qr_logins where code = v_code for update;
  if not found then
    return jsonb_build_object('status', 'invalid');
  end if;

  if r.poll_secret_hash is distinct from v_hash then
    update public.lk_qr_logins
       set consume_attempts = consume_attempts + 1,
           status = case when consume_attempts + 1 >= 8 and status = 'pending' then 'denied' else status end
     where id = r.id;
    return jsonb_build_object('status', 'invalid');
  end if;

  if r.status = 'pending' then
    if r.expires_at <= now() then
      update public.lk_qr_logins set status = 'expired' where id = r.id and status = 'pending';
      return jsonb_build_object('status', 'expired');
    end if;
    return jsonb_build_object('status', 'pending', 'expires_at', r.expires_at);
  end if;

  if r.status = 'approved' then
    if r.expires_at <= now() then
      update public.lk_qr_logins set status = 'expired' where id = r.id and status = 'approved';
      return jsonb_build_object('status', 'expired');
    end if;

    v_uid := r.approved_user_id;
    if v_uid is null then
      update public.lk_qr_logins set status = 'expired' where id = r.id;
      return jsonb_build_object('status', 'expired');
    end if;

    -- 승인된 사용자를 위한 '독립된 새 세션'. 휴대폰 세션과 토큰을 공유하지 않는다.
    -- GoTrue refresh_token 형식과 같게: 12자리 소문자 알파벳+숫자
    v_sid := gen_random_uuid();
    v_bytes := extensions.gen_random_bytes(12);
    v_tok := '';
    for i in 0..11 loop
      v_tok := v_tok || substr(v_alpha, (get_byte(v_bytes, i) % 36) + 1, 1);
    end loop;

    insert into auth.sessions (id, user_id, created_at, updated_at, aal, user_agent, tag)
    values (v_sid, v_uid, now(), now(), 'aal1'::auth.aal_level, r.requester_ua, 'lk_qr_login');

    insert into auth.refresh_tokens (instance_id, token, user_id, revoked, created_at, updated_at, parent, session_id)
    values ('00000000-0000-0000-0000-000000000000'::uuid, v_tok, v_uid::text, false, now(), now(), null, v_sid);

    update public.lk_qr_logins
       set status = 'consumed', consumed_at = now(), session_id = v_sid
     where id = r.id;

    return jsonb_build_object('status', 'consumed', 'refresh_token', v_tok, 'expires_at', r.expires_at);
  end if;

  return jsonb_build_object('status', r.status);
end;
$$;

-- ------------------------------------------------------------
-- 4) PC: 아직 승인되지 않은 자기 코드 취소
-- ------------------------------------------------------------
create or replace function public.lk_qr_cancel(p_code text, p_poll_secret text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text;
  v_hash text;
  r public.lk_qr_logins;
begin
  v_code := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v_code) <> 8 or coalesce(p_poll_secret, '') = '' then
    return jsonb_build_object('status', 'invalid');
  end if;
  v_hash := encode(extensions.digest(p_poll_secret, 'sha256'), 'hex');
  select * into r from public.lk_qr_logins where code = v_code for update;
  if not found or r.poll_secret_hash is distinct from v_hash then
    return jsonb_build_object('status', 'invalid');
  end if;
  if r.status = 'pending' then
    update public.lk_qr_logins set status = 'denied' where id = r.id;
    return jsonb_build_object('status', 'denied');
  end if;
  return jsonb_build_object('status', r.status);
end;
$$;

-- ------------------------------------------------------------
-- 실행 권한: PC(anon) 호출 3종 + 승인(authenticated) 1종만
-- ------------------------------------------------------------
revoke all on function public.lk_qr_create(text, text) from public;
revoke all on function public.lk_qr_peek(text) from public;
revoke all on function public.lk_qr_approve(text) from public;
revoke all on function public.lk_qr_consume(text, text) from public;
revoke all on function public.lk_qr_cancel(text, text) from public;

grant execute on function public.lk_qr_create(text, text) to anon, authenticated;
grant execute on function public.lk_qr_peek(text) to anon, authenticated;
grant execute on function public.lk_qr_approve(text) to authenticated;
grant execute on function public.lk_qr_consume(text, text) to anon, authenticated;
grant execute on function public.lk_qr_cancel(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
