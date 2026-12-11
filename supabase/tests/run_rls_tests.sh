#!/usr/bin/env bash
# Runs the Phase 2 migrations against a throwaway PostgreSQL cluster and
# checks the RLS behaviour as anon / staff / admin / unknown user.
set -uo pipefail

PGBIN=/home/sandbox/.local/lib/python3.10/site-packages/pgserver/pginstall/bin
BASE=/tmp/nawras-pgtest
DATA=$BASE/data
SOCK=$BASE/sock
PORT=55432
DB=nawras
PSQL="/home/sandbox/.local/lib/python3.10/site-packages/pgserver/pginstall/bin/psql -X -q -v ON_ERROR_STOP=1 -At -U postgres -d $DB -h $SOCK -p $PORT"
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
PASS=0; FAIL=0; FAILED=()

ok()   { PASS=$((PASS+1)); printf 'PASS  %s\n' "$1"; }
bad()  { FAIL=$((FAIL+1)); FAILED+=("$1"); printf 'FAIL  %s\n      %s\n' "$1" "$2"; }

rm -rf "$BASE"; mkdir -p "$SOCK"
"$PGBIN/initdb" -D "$DATA" -U postgres -A trust >/dev/null 2>&1 || { echo "initdb failed"; exit 1; }
"$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k $SOCK -c listen_addresses=''" -l "$BASE/server.log" start >/dev/null 2>&1 || { echo "start failed"; cat "$BASE/server.log"; exit 1; }
trap '"$PGBIN/pg_ctl" -D "$DATA" stop -m immediate >/dev/null 2>&1' EXIT

$PSQL -d postgres -c "create database $DB" >/dev/null
$PSQL -f "$ROOT/supabase/tests/bootstrap_supabase_auth.sql" >/dev/null || { echo "bootstrap failed"; exit 1; }
for f in "$ROOT"/supabase/migrations/*.sql; do
  if ! $PSQL -f "$f" >/tmp/mig.out 2>&1; then echo "MIGRATION FAILED: $f"; cat /tmp/mig.out; exit 1; fi
  echo "migrated: $(basename "$f")"
done
# the same three files must be safe to re-run (drop/create guards everywhere)
for f in "$ROOT"/supabase/migrations/*.sql; do
  if ! $PSQL -f "$f" >/tmp/mig2.out 2>&1; then echo "RE-RUN FAILED: $f"; cat /tmp/mig2.out; exit 1; fi
done
echo "migrations re-run cleanly (idempotent)"

# ---- fixtures (superuser: bypasses RLS, as the SQL editor does) ----
IDS=$($PSQL <<'SQL'
insert into auth.users (email) values ('admin@alnawras.test') returning id;
insert into auth.users (email) values ('staff@alnawras.test') returning id;
insert into auth.users (email) values ('staff2@alnawras.test') returning id;
insert into auth.users (email) values ('stranger@alnawras.test') returning id;
insert into auth.users (email, raw_user_meta_data)
  values ('selfpromote@alnawras.test', '{"role":"admin"}'::jsonb) returning id;
SQL
)
mapfile -t IDS <<<"$IDS"
ADMIN=${IDS[0]}; STAFF=${IDS[1]}; STAFF2=${IDS[2]}; STRANGER=${IDS[3]}; SELF=${IDS[4]}
# the documented first-admin procedure
$PSQL -c "update public.profiles set role='admin', full_name='مدير' where id='$ADMIN'" >/dev/null
$PSQL -c "update public.profiles set role='staff', full_name='موظف' where id='$STAFF'" >/dev/null
# a signed-in user whose profile row was never created (or was removed)
$PSQL -c "delete from public.profiles where id='$STRANGER'" >/dev/null

INACTIVE=$($PSQL -c "insert into public.services (name, slug, is_active, display_order) values ('خدمة تجريبية','inactive-test', false, 9) returning id")
ACTIVE=$($PSQL -c "select id from public.services where slug='insect-control'")

run() { # role claims sql
  { echo "set role $1;"; echo "set request.jwt.claims = '$2';"; echo "$3"; } \
    | psql -X -q -At -U postgres -v ON_ERROR_STOP=1 -d "$DB" -h "$SOCK" -p "$PORT" 2>&1
}
check_ok() { # name role claims sql
  local out; out=$(run "$2" "$3" "$4")
  if [ -z "$out" ] || ! grep -q '^ERROR' <<<"$out"; then ok "$1"; else bad "$1" "$out"; fi
}
check_err() { # name role claims sql expected_fragment
  local out; out=$(run "$2" "$3" "$4")
  if grep -Eqi "$5" <<<"$out"; then ok "$1"; else bad "$1" "expected '$5', got: ${out:-<no error>}"; fi
}
check_val() { # name role claims sql expected
  local out; out=$(run "$2" "$3" "$4")
  if [ "$out" = "$5" ]; then ok "$1"; else bad "$1" "expected [$5] got [$out]"; fi
}
ANON='{}'
STAFFC="{\"sub\":\"$STAFF\"}"
STAFF2C="{\"sub\":\"$STAFF2\"}"
ADMINC="{\"sub\":\"$ADMIN\"}"
STRANGERC="{\"sub\":\"$STRANGER\"}"
SELFC="{\"sub\":\"$SELF\"}"

echo
echo "--- public (anon) ---"
check_val "anon sees only the 2 active services" anon "$ANON" \
  "select count(*) from public.services" "2"
check_ok  "anon submits a service request" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,service_id,problem_description,preferred_contact_method) values ('عميل','01012345678','المنيا','المنيا','$ACTIVE','نمل في المطبخ منذ أسبوع','phone')"
check_ok  "anon submits a request with a client reference (no SELECT needed)" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,service_id,problem_description,preferred_contact_method,client_reference) values ('عميل','01012345678','المنيا','المنيا','$ACTIVE','نمل في المطبخ منذ أسبوع','phone','AN-TEST01')"
check_err "anon cannot read the row it just inserted" anon "$ANON" \
  "select count(*) from public.service_requests where client_reference='AN-TEST01'" "permission denied"
check_err "anon cannot write a malformed client reference" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,problem_description,preferred_contact_method,client_reference) values ('عميل','01012345678','المنيا','المنيا','نمل في المطبخ منذ أسبوع','phone','bad ref')" "check constraint"
check_err "anon cannot set status=completed on insert" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,problem_description,preferred_contact_method,status) values ('عميل','01012345678','المنيا','المنيا','نمل في المطبخ منذ أسبوع','phone','completed')" "42501|violates row-level security"
check_err "anon cannot write admin_notes" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,problem_description,preferred_contact_method,admin_notes) values ('عميل','01012345678','المنيا','المنيا','نمل في المطبخ منذ أسبوع','phone','x')" "42501|violates row-level security"
check_err "anon cannot pick an inactive service" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,service_id,problem_description,preferred_contact_method) values ('عميل','01012345678','المنيا','المنيا','$INACTIVE','نمل في المطبخ منذ أسبوع','phone')" "42501|violates row-level security"
check_err "anon cannot read service_requests" anon "$ANON" \
  "select count(*) from public.service_requests" "permission denied"
check_err "anon cannot read contact_messages" anon "$ANON" \
  "select count(*) from public.contact_messages" "permission denied"
check_err "anon cannot read profiles" anon "$ANON" \
  "select count(*) from public.profiles" "permission denied"
check_err "anon cannot insert a profile" anon "$ANON" \
  "insert into public.profiles (id, full_name) values (gen_random_uuid(),'x')" "permission denied"
check_err "anon cannot update services" anon "$ANON" \
  "update public.services set name='x' where slug='insect-control'" "permission denied"
check_err "anon cannot delete a service" anon "$ANON" \
  "delete from public.services where slug='insect-control'" "permission denied"
check_ok  "anon submits a contact message" anon "$ANON" \
  "insert into public.contact_messages (name,phone,email,message) values ('عميل','01012345678','a@b.co','استفسار عن الخدمة')"
check_err "anon cannot set contact status=archived" anon "$ANON" \
  "insert into public.contact_messages (name,phone,message,status) values ('عميل','01012345678','استفسار','archived')" "42501|violates row-level security"
check_err "anon rejects a malformed phone" anon "$ANON" \
  "insert into public.service_requests (customer_name,phone,governorate,city,problem_description,preferred_contact_method) values ('عميل','abc','المنيا','المنيا','نمل في المطبخ منذ أسبوع','phone')" "check constraint"

echo
echo "--- signed-in stranger (no profile row) ---"
check_val "stranger sees zero requests" authenticated "$STRANGERC" \
  "select count(*) from public.service_requests" "0"
check_val "stranger sees only active services" authenticated "$STRANGERC" \
  "select count(*) from public.services" "2"
check_val "stranger cannot read profiles" authenticated "$STRANGERC" \
  "select count(*) from public.profiles" "0"
check_err "stranger cannot insert a service" authenticated "$STRANGERC" \
  "insert into public.services (name,slug) values ('x','x-test')" "42501|violates row-level security"

echo
echo "--- staff ---"
check_ok  "staff reads requests" authenticated "$STAFFC" \
  "select count(*) from public.service_requests"
check_val "staff reads own profile only" authenticated "$STAFFC" \
  "select count(*) from public.profiles" "1"
check_ok  "staff changes a request status" authenticated "$STAFFC" \
  "update public.service_requests set status='in_progress' where id=(select id from public.service_requests limit 1)"
check_ok  "staff writes internal notes" authenticated "$STAFFC" \
  "update public.service_requests set admin_notes='تم الاتصال' where id=(select id from public.service_requests limit 1)"
check_err "staff cannot rewrite customer data" authenticated "$STAFFC" \
  "update public.service_requests set phone='01099999999' where id=(select id from public.service_requests limit 1)" "42501|staff may only change"
check_err "staff cannot promote self to admin" authenticated "$STAFFC" \
  "update public.profiles set role='admin' where id='$STAFF'" "42501|only an administrator"
check_ok  "staff edits own full_name" authenticated "$STAFFC" \
  "update public.profiles set full_name='موظف الدعم' where id='$STAFF'"
check_err "staff cannot insert a service" authenticated "$STAFFC" \
  "insert into public.services (name,slug) values ('خدمة','staff-test')" "42501|violates row-level security"
BEFORE_DEL=$($PSQL -c "select count(*) from public.service_requests")
run authenticated "$STAFFC" "delete from public.service_requests where id=(select id from public.service_requests limit 1)" >/dev/null
AFTER_DEL=$($PSQL -c "select count(*) from public.service_requests")
if [ "$BEFORE_DEL" = "$AFTER_DEL" ]; then ok "staff delete touches no rows ($BEFORE_DEL unchanged)"; else bad "staff delete touches no rows" "count went $BEFORE_DEL -> $AFTER_DEL"; fi
check_err "staff cannot read the inactive service" authenticated "$STAFFC" \
  "select count(*) from public.services where is_active = false" "0"

echo
echo "--- admin ---"
check_ok  "admin reads requests" authenticated "$ADMINC" \
  "select count(*) from public.service_requests"
check_val "admin reads every profile" authenticated "$ADMINC" \
  "select count(*) from public.profiles" "4"
check_ok  "admin edits customer data" authenticated "$ADMINC" \
  "update public.service_requests set phone='01099999999' where id=(select id from public.service_requests limit 1)"
check_ok  "admin creates a service" authenticated "$ADMINC" \
  "insert into public.services (name,slug,display_order) values ('خدمة إضافية','extra-test',5)"
check_ok  "admin promotes a staff member" authenticated "$ADMINC" \
  "update public.profiles set role='admin' where id='$STAFF2'"
check_val "admin sees the inactive service too" authenticated "$ADMINC" \
  "select count(*) from public.services where is_active = false" "1"
check_ok  "admin deletes a request" authenticated "$ADMINC" \
  "delete from public.service_requests where id=(select id from public.service_requests limit 1)"

echo
echo "--- a fresh signup gets no access (pending) ---"
check_val "profile created from auth.users defaults to pending" authenticated "$SELFC" \
  "select role from public.profiles where id='$SELF'" "pending"
check_val "pending user reads zero requests" authenticated "$SELFC" \
  "select count(*) from public.service_requests" "0"
check_val "pending user reads zero contact messages" authenticated "$SELFC" \
  "select count(*) from public.contact_messages" "0"
check_val "pending user reads only its own profile" authenticated "$SELFC" \
  "select count(*) from public.profiles" "1"
check_val "pending user sees the active services (public data)" authenticated "$SELFC" \
  "select count(*) from public.services" "3"
check_val "pending user deletes nothing" authenticated "$SELFC" \
  "with d as (delete from public.service_requests returning id) select count(*) from d" "0"
check_val "pending user updates nothing" authenticated "$SELFC" \
  "with u as (update public.service_requests set status='cancelled' returning id) select count(*) from u" "0"
check_err "pending user cannot insert a service" authenticated "$SELFC" \
  "insert into public.services (name, slug) values ('خدمة','pending-test')" "42501|violates row-level security"
check_err "signup metadata cannot grant admin" authenticated "$SELFC" \
  "update public.profiles set role='admin' where id='$SELF'" "42501|only an administrator"
check_err "pending user cannot raise itself to staff" authenticated "$SELFC" \
  "update public.profiles set role='staff' where id='$SELF'" "42501|only an administrator"


echo
echo "--- phase 3: articles, coverage, settings, storage ---"
# fixtures written as superuser, exactly like the SQL editor
$PSQL >/dev/null <<SQL
insert into public.article_categories (name, slug, is_active, display_order)
values ('تصنيف منشور','cat-live', true, 1), ('تصنيف مخفي','cat-hidden', false, 2);
insert into public.articles (title, slug, content, status, published_at, category_id)
values ('مقال منشور','live-article','محتوى تجريبي كافٍ لاجتياز قيد الطول في الجدول.', 'published', now() - interval '1 day',
        (select id from public.article_categories where slug='cat-live'));
insert into public.articles (title, slug, content, status)
values ('مقال مسودة','draft-article','محتوى تجريبي كافٍ لاجتياز قيد الطول في الجدول.', 'draft');
insert into public.articles (title, slug, content, status, published_at)
values ('مقال مجدول','future-article','محتوى تجريبي كافٍ لاجتياز قيد الطول في الجدول.', 'published', now() + interval '2 days');
insert into public.coverage_areas (governorate, city, is_active, display_order)
values ('محافظة ظاهرة','مدينة ظاهرة', true, 1), ('محافظة مخفية', null, false, 2);
insert into storage.objects (bucket_id, name) values ('site-media','logo/test.png');
SQL

check_val "anon reads only the published article" anon "$ANON" \
  "select count(*) from public.articles" "1"
# 3 active categories come from the seed migration, plus the fixture above
check_val "anon reads only the active categories" anon "$ANON" \
  "select count(*) from public.article_categories" "4"
check_val "anon reads only the active coverage row" anon "$ANON" \
  "select count(*) from public.coverage_areas" "1"
check_val "anon reads the public settings view" anon "$ANON" \
  "select company_name from public.site_settings_public" "شركة النورس الألمانية لإبادة الحشرات والقوارض"
check_err "anon cannot read the settings table" anon "$ANON" \
  "select count(*) from public.site_settings" "42501|permission denied"
check_err "anon cannot read private settings fields" anon "$ANON" \
  "select notify_email from public.site_settings_public" "42703|does not exist"
check_err "anon cannot insert an article" anon "$ANON" \
  "insert into public.articles (title, slug, content) values ('محاولة','anon-article','محتوى تجريبي كافٍ لاجتياز قيد الطول.')" "42501|permission denied|violates row-level security"
check_val "staff reads no drafts" authenticated "$STAFFC" \
  "select count(*) from public.articles" "1"
check_err "staff cannot insert an article" authenticated "$STAFFC" \
  "insert into public.articles (title, slug, content) values ('موظف','staff-article','محتوى تجريبي كافٍ لاجتياز قيد الطول.')" "42501|violates row-level security"
check_val "admin reads drafts too" authenticated "$ADMINC" \
  "select count(*) from public.articles" "3"
check_ok "admin inserts an article" authenticated "$ADMINC" \
  "insert into public.articles (title, slug, content) values ('مقال جديد','new-article','محتوى تجريبي كافٍ لاجتياز قيد الطول في الجدول.')"
check_ok "admin inserts a coverage area" authenticated "$ADMINC" \
  "insert into public.coverage_areas (governorate) values ('محافظة جديدة')"
check_ok "admin updates the settings" authenticated "$ADMINC" \
  "update public.site_settings set working_hours = 'من ٩ إلى ٦' where id = 1"
check_val "publishing stamps published_at automatically" authenticated "$ADMINC" \
  "update public.articles set status='published' where slug='draft-article' returning (published_at is not null)::text" "true"
check_val "returning to draft clears published_at" authenticated "$ADMINC" \
  "update public.articles set status='draft' where slug='draft-article' returning (published_at is null)::text" "true"
check_ok "admin deletes an article" authenticated "$ADMINC" \
  "delete from public.articles where slug='new-article'"
check_val "anon reads a public image" anon "$ANON" \
  "select count(*) from storage.objects where bucket_id='site-media'" "1"
check_err "anon cannot upload an image" anon "$ANON" \
  "insert into storage.objects (bucket_id, name) values ('site-media','x/y.png')" "42501|violates row-level security"
check_ok "admin uploads an image" authenticated "$ADMINC" \
  "insert into storage.objects (bucket_id, name) values ('site-media','services/x.png')"
check_err "staff cannot upload an image" authenticated "$STAFFC" \
  "insert into storage.objects (bucket_id, name) values ('site-media','services/y.png')" "42501|violates row-level security"
check_val "staff marks a contact message as read" authenticated "$STAFFC" \
  "with u as (update public.contact_messages set status='read' returning id) select count(*) from u" "1"
check_val "staff cannot delete a contact message" authenticated "$STAFFC" \
  "with d as (delete from public.contact_messages returning id) select count(*) from d" "0"
check_err "anon cannot insert a pre-read message" anon "$ANON" \
  "insert into public.contact_messages (name, phone, message, status) values ('اسم','01000000000','رسالة تجريبية كافية','read')" "42501|violates row-level security"

echo
echo
printf '===== %d passed, %d failed =====\n' "$PASS" "$FAIL"
for f in "${FAILED[@]:-}"; do [ -n "$f" ] && printf 'FAILED: %s\n' "$f"; done
[ "$FAIL" -eq 0 ]
