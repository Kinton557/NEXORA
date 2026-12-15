create table profiles(id uuid primary key references auth.users on delete cascade,full_name text,bio text,location text,avatar_url text,kyc_status text not null default 'not_started' check(kyc_status in('not_started','pending_review','verified','rejected')),created_at timestamptz default now());
create table user_roles(user_id uuid references profiles on delete cascade,role text check(role in('student','job_seeker','employer','agent','owner','provider','seller','rental_provider','instructor','admin')),primary key(user_id,role));
create table listings(id uuid primary key default gen_random_uuid(),owner_id uuid not null references profiles,division text not null check(division in('learn','careers','property','rentals','services','market')),title text not null,description text,price numeric,location text,category text,images text[] default '{}',status text default 'draft',created_at timestamptz default now());
create table conversations(id uuid primary key default gen_random_uuid(),listing_id uuid references listings,created_at timestamptz default now());
create table conversation_members(conversation_id uuid references conversations on delete cascade,user_id uuid references profiles,primary key(conversation_id,user_id));
create table messages(id uuid primary key default gen_random_uuid(),conversation_id uuid references conversations on delete cascade,sender_id uuid references profiles,body text not null,read_at timestamptz,created_at timestamptz default now());
alter table profiles enable row level security;alter table user_roles enable row level security;alter table listings enable row level security;alter table messages enable row level security;
create policy "own profile" on profiles for all using(auth.uid()=id);
create policy "read published" on listings for select using(status='published' or owner_id=auth.uid());
create policy "owner writes" on listings for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());
-- Remaining tables (jobs, properties, products, courses, bookings, payments, subscriptions, reviews, notifications) come in later stages.

-- Stage 1b: roles, verification, signup trigger
create table verification_requests(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles on delete cascade,kind text not null default 'identity',status text not null default 'pending' check(status in('pending','approved','rejected')),reviewer_note text,created_at timestamptz default now());
alter table verification_requests enable row level security;
create policy "own requests read" on verification_requests for select using(user_id=auth.uid());
create policy "own requests insert" on verification_requests for insert with check(user_id=auth.uid() and status='pending');
-- users may add/remove their own NON-admin roles
create policy "own roles read" on user_roles for select using(user_id=auth.uid());
create policy "own roles add" on user_roles for insert with check(user_id=auth.uid() and role<>'admin');
create policy "own roles remove" on user_roles for delete using(user_id=auth.uid() and role<>'admin');
-- stop users from changing their own kyc_status (only admins/service role)
create or replace function protect_kyc() returns trigger language plpgsql as $$
begin if new.kyc_status is distinct from old.kyc_status and auth.role()<>'service_role' then new.kyc_status:=old.kyc_status; end if; return new; end $$;
create trigger protect_kyc_t before update on profiles for each row execute function protect_kyc();
-- when a pending request is created, mark profile pending_review
create or replace function mark_pending() returns trigger language plpgsql security definer as $$
begin update profiles set kyc_status='pending_review' where id=new.user_id and kyc_status in('not_started','rejected'); return new; end $$;
create trigger mark_pending_t after insert on verification_requests for each row execute function mark_pending();
create or replace function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Stage 2: listings, messaging, saved items, storage
alter table listings add column if not exists details jsonb default '{}'::jsonb;
alter table listings add column if not exists contact text;
alter table listings add constraint listings_len check(char_length(title) between 3 and 120 and char_length(coalesce(description,''))<=4000 and (price is null or price>=0) and cardinality(images)<=6);
create or replace function can_post(d text) returns boolean language sql stable security definer as $$
 select exists(select 1 from user_roles r where r.user_id=auth.uid() and r.role = any(case d
  when 'learn' then array['instructor'] when 'careers' then array['employer'] when 'property' then array['agent','owner']
  when 'rentals' then array['rental_provider'] when 'services' then array['provider'] when 'market' then array['seller'] else array[]::text[] end)) $$;
drop policy "owner writes" on listings;
create policy "owner insert" on listings for insert with check(owner_id=auth.uid() and can_post(division));
create policy "owner update" on listings for update using(owner_id=auth.uid()) with check(owner_id=auth.uid() and can_post(division));
create policy "owner delete" on listings for delete using(owner_id=auth.uid());
create table saved_items(user_id uuid references profiles on delete cascade,listing_id uuid references listings on delete cascade,created_at timestamptz default now(),primary key(user_id,listing_id));
alter table saved_items enable row level security;
create policy "own saved" on saved_items for all using(user_id=auth.uid()) with check(user_id=auth.uid());
alter table conversations enable row level security;alter table conversation_members enable row level security;
create or replace function is_member(c uuid) returns boolean language sql stable security definer as $$ select exists(select 1 from conversation_members where conversation_id=c and user_id=auth.uid()) $$;
create policy "members read conv" on conversations for select using(is_member(id));
create policy "members read members" on conversation_members for select using(is_member(conversation_id));
create policy "members read msgs" on messages for select using(is_member(conversation_id));
create policy "members send" on messages for insert with check(sender_id=auth.uid() and is_member(conversation_id) and char_length(body) between 1 and 2000);
create policy "members mark read" on messages for update using(is_member(conversation_id) and sender_id<>auth.uid());
create or replace function start_conversation(p_listing uuid) returns uuid language plpgsql security definer as $$
declare o uuid; c uuid; begin
 select owner_id into o from listings where id=p_listing and status='published'; if o is null then raise exception 'Listing not found'; end if;
 if o=auth.uid() then raise exception 'This is your own listing'; end if;
 select cm.conversation_id into c from conversation_members cm join conversations v on v.id=cm.conversation_id where v.listing_id=p_listing and cm.user_id=auth.uid() limit 1;
 if c is null then insert into conversations(listing_id) values(p_listing) returning id into c; insert into conversation_members values(c,auth.uid()),(c,o); end if;
 return c; end $$;
create or replace function my_conversations() returns table(id uuid,title text,other_name text,last_body text,last_at timestamptz,unread bigint) language sql stable security definer as $$
 select c.id,l.title,(select p.full_name from conversation_members m2 join profiles p on p.id=m2.user_id where m2.conversation_id=c.id and m2.user_id<>auth.uid() limit 1),
  (select body from messages where conversation_id=c.id order by created_at desc limit 1),(select created_at from messages where conversation_id=c.id order by created_at desc limit 1),
  (select count(*) from messages where conversation_id=c.id and sender_id<>auth.uid() and read_at is null)
 from conversations c join conversation_members m on m.conversation_id=c.id and m.user_id=auth.uid() left join listings l on l.id=c.listing_id order by 5 desc nulls last $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('listing-images','listing-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy "upload own folder" on storage.objects for insert to authenticated with check(bucket_id='listing-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "delete own images" on storage.objects for delete to authenticated using(bucket_id='listing-images' and (storage.foldername(name))[1]=auth.uid()::text);

-- Stage 3: applications, enrolments, bookings, reviews, notifications
create policy "profiles readable" on profiles for select to authenticated using(true);
create table applications(id uuid primary key default gen_random_uuid(),listing_id uuid not null references listings on delete cascade,applicant_id uuid not null references profiles on delete cascade,cover_note text check(char_length(cover_note)<=2000),cv_path text,status text not null default 'submitted' check(status in('submitted','reviewing','shortlisted','rejected','hired')),created_at timestamptz default now(),unique(listing_id,applicant_id));
create table enrolments(id uuid primary key default gen_random_uuid(),listing_id uuid not null references listings on delete cascade,user_id uuid not null references profiles on delete cascade,status text not null default 'active' check(status in('active','completed','cancelled')),created_at timestamptz default now(),unique(listing_id,user_id));
create table bookings(id uuid primary key default gen_random_uuid(),listing_id uuid not null references listings on delete cascade,requester_id uuid not null references profiles on delete cascade,start_date date not null,end_date date,note text check(char_length(note)<=1000),status text not null default 'pending' check(status in('pending','confirmed','declined','cancelled')),created_at timestamptz default now(),check(end_date is null or end_date>=start_date));
create table reviews(id uuid primary key default gen_random_uuid(),listing_id uuid not null references listings on delete cascade,author_id uuid not null references profiles on delete cascade,rating int not null check(rating between 1 and 5),comment text check(char_length(comment)<=1000),created_at timestamptz default now(),unique(listing_id,author_id));
create table notifications(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles on delete cascade,title text not null,body text,link text,read_at timestamptz,created_at timestamptz default now());
alter table applications enable row level security;alter table enrolments enable row level security;alter table bookings enable row level security;alter table reviews enable row level security;alter table notifications enable row level security;
create or replace function listing_owner(l uuid) returns uuid language sql stable security definer as $$ select owner_id from listings where id=l $$;
create policy "apply" on applications for insert with check(applicant_id=auth.uid() and status='submitted' and listing_owner(listing_id)<>auth.uid() and exists(select 1 from listings where id=listing_id and division='careers' and status='published'));
create policy "see applications" on applications for select using(applicant_id=auth.uid() or listing_owner(listing_id)=auth.uid());
create policy "enrol free" on enrolments for insert with check(user_id=auth.uid() and status='active' and listing_owner(listing_id)<>auth.uid() and exists(select 1 from listings where id=listing_id and division='learn' and status='published' and coalesce(price,0)=0));
create policy "see enrolments" on enrolments for select using(user_id=auth.uid() or listing_owner(listing_id)=auth.uid());
create policy "book" on bookings for insert with check(requester_id=auth.uid() and status='pending' and listing_owner(listing_id)<>auth.uid() and exists(select 1 from listings where id=listing_id and division in('property','rentals','services') and status='published'));
create policy "see bookings" on bookings for select using(requester_id=auth.uid() or listing_owner(listing_id)=auth.uid());
create policy "read reviews" on reviews for select using(true);
create policy "write review" on reviews for insert with check(author_id=auth.uid() and listing_owner(listing_id)<>auth.uid());
create policy "delete own review" on reviews for delete using(author_id=auth.uid());
create policy "own notifications read" on notifications for select using(user_id=auth.uid());
create policy "own notifications update" on notifications for update using(user_id=auth.uid());
create or replace function set_request_status(p_kind text,p_id uuid,p_status text) returns void language plpgsql security definer as $$
declare l uuid; u uuid; begin
 if p_kind='application' then select listing_id into l from applications where id=p_id; if listing_owner(l)<>auth.uid() or p_status not in('reviewing','shortlisted','rejected','hired') then raise exception 'Not allowed'; end if; update applications set status=p_status where id=p_id;
 elsif p_kind='booking' then select listing_id,requester_id into l,u from bookings where id=p_id;
  if listing_owner(l)=auth.uid() and p_status in('confirmed','declined') then update bookings set status=p_status where id=p_id;
  elsif u=auth.uid() and p_status='cancelled' then update bookings set status='cancelled' where id=p_id;
  else raise exception 'Not allowed'; end if;
 elsif p_kind='enrolment' then if p_status<>'cancelled' then raise exception 'Not allowed'; end if; update enrolments set status='cancelled' where id=p_id and user_id=auth.uid();
 else raise exception 'Unknown kind'; end if; end $$;
create or replace function notify(u uuid,t text,b text,lk text) returns void language sql security definer as $$ insert into notifications(user_id,title,body,link) values(u,t,b,lk) $$;
create or replace function trg_new_request() returns trigger language plpgsql security definer as $$
declare l uuid; t text; begin
 l:=new.listing_id; select title into t from listings where id=l;
 if tg_table_name='applications' then perform notify(listing_owner(l),'New application','Someone applied to '||t,'/manage');
 elsif tg_table_name='bookings' then perform notify(listing_owner(l),'New booking request','Request for '||t,'/manage');
 else perform notify(listing_owner(l),'New enrolment','Someone enrolled in '||t,'/manage'); end if; return new; end $$;
create trigger t_app after insert on applications for each row execute function trg_new_request();
create trigger t_book after insert on bookings for each row execute function trg_new_request();
create trigger t_enr after insert on enrolments for each row execute function trg_new_request();
create or replace function trg_status() returns trigger language plpgsql security definer as $$
begin if new.status is distinct from old.status then perform notify(coalesce(new.applicant_id,new.requester_id),'Status updated','Your request is now: '||new.status,'/activity'); end if; return new; end $$;
create trigger t_app_s after update on applications for each row execute function trg_status();
create or replace function trg_status_b() returns trigger language plpgsql security definer as $$
begin if new.status is distinct from old.status and auth.uid() is distinct from new.requester_id then perform notify(new.requester_id,'Booking '||new.status,'Your booking request is now: '||new.status,'/activity'); end if; return new; end $$;
create trigger t_book_s after update on bookings for each row execute function trg_status_b();
create or replace function trg_msg() returns trigger language plpgsql security definer as $$
begin insert into notifications(user_id,title,body,link) select user_id,'New message',left(new.body,80),'/inbox/'||new.conversation_id from conversation_members where conversation_id=new.conversation_id and user_id<>new.sender_id; return new; end $$;
create trigger t_msg after insert on messages for each row execute function trg_msg();
-- private CV bucket (PDF only)
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('cvs','cvs',false,5242880,array['application/pdf']) on conflict do nothing;
create policy "cv upload own" on storage.objects for insert to authenticated with check(bucket_id='cvs' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "cv read own or employer" on storage.objects for select to authenticated using(bucket_id='cvs' and ((storage.foldername(name))[1]=auth.uid()::text or exists(select 1 from applications a where a.cv_path=name and listing_owner(a.listing_id)=auth.uid())));

-- Stage 4: admin, moderation, plans, payments
-- Make yourself the first admin by running (once, in the SQL editor): insert into user_roles values('<your-user-uuid>','admin');
create or replace function is_admin() returns boolean language sql stable security definer as $$ select exists(select 1 from user_roles where user_id=auth.uid() and role='admin') $$;
alter table listings add column if not exists featured boolean not null default false;
create or replace function protect_listing() returns trigger language plpgsql as $$
begin if not is_admin() then
 if tg_op='INSERT' then new.featured:=false; if new.status not in('published','draft') then new.status:='published'; end if;
 else new.featured:=old.featured; if old.status='hidden' then new.status:='hidden'; elsif new.status not in('published','draft') then new.status:=old.status; end if; end if;
end if; return new; end $$;
create trigger protect_listing_t before insert or update on listings for each row execute function protect_listing();
create or replace function protect_kyc() returns trigger language plpgsql as $$
begin if new.kyc_status is distinct from old.kyc_status and auth.role()<>'service_role' and coalesce(current_setting('nexora.admin',true),'')<>'1' then new.kyc_status:=old.kyc_status; end if; return new; end $$;
create policy "admin read roles" on user_roles for select using(is_admin());
create policy "admin all listings" on listings for all using(is_admin()) with check(is_admin());
create policy "admin read verifications" on verification_requests for select using(is_admin());
create or replace function admin_review_verification(p_id uuid,p_approve boolean,p_note text default null) returns void language plpgsql security definer as $$
declare u uuid; begin if not is_admin() then raise exception 'Not allowed'; end if;
 select user_id into u from verification_requests where id=p_id and status='pending'; if u is null then raise exception 'Request not found'; end if;
 perform set_config('nexora.admin','1',true);
 update verification_requests set status=case when p_approve then 'approved' else 'rejected' end,reviewer_note=left(p_note,500) where id=p_id;
 update profiles set kyc_status=case when p_approve then 'verified' else 'rejected' end where id=u;
 perform notify(u,'Verification '||case when p_approve then 'approved' else 'rejected' end,coalesce(p_note,''),'/verify'); end $$;
create table reports(id uuid primary key default gen_random_uuid(),listing_id uuid references listings on delete cascade,reporter_id uuid not null references profiles on delete cascade,reason text not null check(char_length(reason) between 3 and 1000),status text not null default 'open' check(status in('open','resolved','dismissed')),created_at timestamptz default now());
alter table reports enable row level security;
create policy "file report" on reports for insert with check(reporter_id=auth.uid() and status='open');
create policy "see reports" on reports for select using(reporter_id=auth.uid() or is_admin());
create policy "admin update reports" on reports for update using(is_admin());
create table plans(id text primary key,name text not null,audience text,features text[] default '{}',price numeric check(price is null or price>=0),currency text default 'USD',period text default 'month',active boolean default true);
insert into plans(id,name,audience,features) values
('free','Free','Everyone','{"Browse and search all divisions","Post limited listings","Messaging"}'),
('premium','Premium','Individuals','{"Priority support","Saved search alerts","Profile badge"}'),
('business','Business','Companies and sellers','{"Business profile","Analytics","More active listings"}'),
('agent','Agent','Property agents','{"Agent profile","Verified agent badge eligibility","Listing tools"}') on conflict do nothing;
alter table plans enable row level security;
create policy "plans public" on plans for select using(true);
create policy "plans admin" on plans for all using(is_admin()) with check(is_admin());
create table subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles on delete cascade,plan_id text not null references plans,status text not null default 'active' check(status in('active','expired','cancelled')),started_at timestamptz default now(),current_period_end timestamptz not null);
create table payments(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles,purpose text not null check(purpose in('subscription','featured_listing','verification_fee','course')),plan_id text references plans,listing_id uuid references listings,amount numeric not null check(amount>0),currency text not null default 'USD',provider text not null,provider_ref text,poll_url text,status text not null default 'pending' check(status in('pending','paid','failed','cancelled')),receipt_no text unique,created_at timestamptz default now(),paid_at timestamptz);
alter table subscriptions enable row level security;alter table payments enable row level security;
create policy "own subs" on subscriptions for select using(user_id=auth.uid() or is_admin());
create policy "own payments" on payments for select using(user_id=auth.uid() or is_admin());
-- no insert/update policies: only the server (service role) writes payments and subscriptions
create table platform_settings(key text primary key,value text,note text);
insert into platform_settings values('commission_percent',null,'Optional transaction commission, set by admin'),('featured_listing_price',null,'Price of a featured listing'),('verification_fee',null,'Verification fee, if any'),('support_email',null,'Shown to users') on conflict do nothing;
alter table platform_settings enable row level security;
create policy "settings admin" on platform_settings for all using(is_admin()) with check(is_admin());

-- Stage 5: lessons, progress, certificates, CV builder
create table lessons(id uuid primary key default gen_random_uuid(),course_id uuid not null references listings on delete cascade,position int not null default 0,title text not null check(char_length(title) between 2 and 120),video_url text check(video_url is null or video_url ~ '^https://'),content text check(char_length(content)<=5000),created_at timestamptz default now());
create or replace function can_access_course(c uuid) returns boolean language sql stable security definer as $$
 select listing_owner(c)=auth.uid() or is_admin() or exists(select 1 from enrolments where listing_id=c and user_id=auth.uid() and status in('active','completed')) $$;
alter table lessons enable row level security;
create policy "lessons read" on lessons for select using(can_access_course(course_id));
create policy "lessons write" on lessons for all using(listing_owner(course_id)=auth.uid()) with check(listing_owner(course_id)=auth.uid() and exists(select 1 from listings where id=course_id and division='learn'));
create table lesson_progress(user_id uuid references profiles on delete cascade,lesson_id uuid references lessons on delete cascade,completed_at timestamptz default now(),primary key(user_id,lesson_id));
alter table lesson_progress enable row level security;
create policy "own progress read" on lesson_progress for select using(user_id=auth.uid());
create policy "own progress add" on lesson_progress for insert with check(user_id=auth.uid() and exists(select 1 from lessons l where l.id=lesson_id and can_access_course(l.course_id)));
create policy "own progress remove" on lesson_progress for delete using(user_id=auth.uid());
create table certificates(id uuid primary key default gen_random_uuid(),code text unique not null,user_id uuid not null references profiles,course_id uuid not null references listings on delete cascade,issued_at timestamptz default now(),unique(user_id,course_id));
alter table certificates enable row level security;
create policy "own certs" on certificates for select using(user_id=auth.uid());
create or replace function issue_certificate(p_course uuid) returns text language plpgsql security definer as $$
declare total int; done int; c text; begin
 if not exists(select 1 from enrolments where listing_id=p_course and user_id=auth.uid() and status in('active','completed')) then raise exception 'You are not enrolled in this course'; end if;
 select count(*) into total from lessons where course_id=p_course;
 select count(*) into done from lesson_progress p join lessons l on l.id=p.lesson_id where l.course_id=p_course and p.user_id=auth.uid();
 if total=0 or done<total then raise exception 'Complete every lesson first'; end if;
 select code into c from certificates where user_id=auth.uid() and course_id=p_course; if c is not null then return c; end if;
 c:='NXC-'||upper(substr(md5(random()::text||clock_timestamp()::text),1,10));
 insert into certificates(code,user_id,course_id) values(c,auth.uid(),p_course);
 update enrolments set status='completed' where listing_id=p_course and user_id=auth.uid();
 perform notify(auth.uid(),'Certificate issued','You completed a course.','/certificate/'||c); return c; end $$;
create or replace function verify_certificate(p_code text) returns table(holder text,course text,issued_at timestamptz) language sql stable security definer as $$
 select p.full_name,l.title,c.issued_at from certificates c join profiles p on p.id=c.user_id join listings l on l.id=c.course_id where c.code=p_code $$;
create table cv_profiles(user_id uuid primary key references profiles on delete cascade,data jsonb not null default '{}' check(octet_length(data::text)<=50000),updated_at timestamptz default now());
alter table cv_profiles enable row level security;
create policy "own cv" on cv_profiles for all using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Stage 6: featured-listing and verification-fee payments, suspension
alter table listings add column if not exists featured_until timestamptz;
alter table profiles add column if not exists suspended boolean not null default false;
alter table payments add column if not exists consumed_at timestamptz;
-- end-user requests only: service role, cron and the SQL editor (auth.uid() is null) are trusted
create or replace function protect_listing() returns trigger language plpgsql as $$
begin if auth.uid() is not null and not is_admin() then
 if tg_op='INSERT' then new.featured:=false; new.featured_until:=null; if new.status not in('published','draft') then new.status:='published'; end if;
 else new.featured:=old.featured; new.featured_until:=old.featured_until; if old.status='hidden' then new.status:='hidden'; elsif new.status not in('published','draft') then new.status:=old.status; end if; end if;
end if; return new; end $$;
create or replace function protect_kyc() returns trigger language plpgsql as $$
begin if auth.uid() is not null and coalesce(current_setting('nexora.admin',true),'')<>'1' then new.kyc_status:=old.kyc_status; new.suspended:=old.suspended; end if; return new; end $$;
create or replace function setting_num(k text) returns numeric language sql stable security definer as $$ select case when value ~ '^[0-9]+(\.[0-9]+)?$' then value::numeric end from platform_settings where key=k $$;
create or replace function public_fees() returns table(featured numeric,verification numeric) language sql stable security definer as $$ select setting_num('featured_listing_price'),setting_num('verification_fee') $$;
create or replace function fee_cleared() returns boolean language sql stable security definer as $$
 select coalesce(setting_num('verification_fee'),0)=0 or exists(select 1 from payments where user_id=auth.uid() and purpose='verification_fee' and status='paid' and consumed_at is null) $$;
drop policy "own requests insert" on verification_requests;
create policy "own requests insert" on verification_requests for insert with check(user_id=auth.uid() and status='pending' and fee_cleared());
create or replace function consume_fee() returns trigger language plpgsql security definer as $$
begin if coalesce(setting_num('verification_fee'),0)>0 then
 update payments set consumed_at=now() where id=(select id from payments where user_id=new.user_id and purpose='verification_fee' and status='paid' and consumed_at is null order by paid_at limit 1); end if; return new; end $$;
create trigger consume_fee_t after insert on verification_requests for each row execute function consume_fee();
-- Optional hourly expiry of paid featured placement (enable the pg_cron extension in Supabase first):
-- select cron.schedule('expire-featured','0 * * * *',$$update listings set featured=false where featured_until is not null and featured_until<now()$$);

-- Stage 7: paid course enrolment, business profiles
alter table payments add column if not exists commission_percent numeric;
alter table user_roles drop constraint if exists user_roles_role_check;
alter table user_roles add constraint user_roles_role_check check(role in('student','job_seeker','employer','agent','owner','provider','seller','rental_provider','instructor','business','admin'));
create table business_profiles(user_id uuid primary key references profiles on delete cascade,name text not null check(char_length(name) between 2 and 100),description text check(char_length(description)<=2000),website text check(website is null or website ~ '^https://'),location text check(char_length(location)<=80),created_at timestamptz default now());
alter table business_profiles enable row level security;
create policy "businesses public" on business_profiles for select using(true);
create policy "business own write" on business_profiles for all using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select 1 from user_roles where user_id=auth.uid() and role='business'));
