create table public.exhibit_drafts (
    id uuid primary key default gen_random_uuid(),
    owner_id text not null,
    slug uuid not null unique default gen_random_uuid(),
    content jsonb not null check (jsonb_typeof(content) = 'object'),
    version integer not null default 1 check (version > 0),
    updated_at timestamptz not null default now(),
    active_revision uuid,
    deleted_at timestamptz
);
create index exhibit_drafts_owner on public.exhibit_drafts(owner_id, updated_at desc);

create table public.exhibit_revisions (
    id uuid primary key,
    draft_id uuid not null references public.exhibit_drafts(id),
    idempotency_key uuid not null,
    request jsonb not null,
    snapshot jsonb not null,
    manifest jsonb not null,
    retired_at timestamptz,
    unique (draft_id, idempotency_key),
    unique (draft_id, id)
);
alter table public.exhibit_drafts add constraint exhibit_active_revision
    foreign key (id, active_revision) references public.exhibit_revisions(draft_id, id);

create table public.exhibit_media (
    id uuid primary key default gen_random_uuid(),
    draft_id uuid not null references public.exhibit_drafts(id),
    metadata jsonb not null,
    object_version text,
    created_at timestamptz not null default now(),
    cancelled_at timestamptz
);
create index exhibit_media_draft on public.exhibit_media(draft_id);

alter table public.exhibit_drafts enable row level security;
alter table public.exhibit_revisions enable row level security;
alter table public.exhibit_media enable row level security;

-- The Next.js server owns every write and all revision and media access.
revoke all on public.exhibit_drafts, public.exhibit_revisions, public.exhibit_media from public, anon, authenticated;
grant select (id, content, version, updated_at) on public.exhibit_drafts to authenticated;
create policy exhibit_draft_owner_read on public.exhibit_drafts
    for select to authenticated
    using (owner_id = (select auth.uid())::text and deleted_at is null);

-- Registered independently before copying so interrupted publishes can be reclaimed.
create table public.exhibit_copy_attempts (
    revision_id uuid primary key,
    draft_id uuid not null,
    started_at timestamptz not null default now()
);
alter table public.exhibit_copy_attempts enable row level security;
revoke all on public.exhibit_copy_attempts from public, anon, authenticated;

-- An operator can inspect this list before removing stored object versions.
create view public.exhibit_media_cleanup_candidates with (security_invoker = true) as
    select 'draft-media'::text as kind, d.owner_id, d.id as draft_id, m.id as object_id
    from public.exhibit_media m join public.exhibit_drafts d on d.id = m.draft_id
    where d.deleted_at < now() - interval '1 day'
       or (m.object_version is null and m.created_at < now() - interval '1 day')
    union
    select 'revision', d.owner_id, d.id, r.id
    from public.exhibit_revisions r join public.exhibit_drafts d on d.id = r.draft_id
    where r.retired_at < now() - interval '1 day' and d.active_revision is distinct from r.id
    union
    select 'revision', d.owner_id, d.id, a.revision_id
    from public.exhibit_copy_attempts a join public.exhibit_drafts d on d.id = a.draft_id
    where a.started_at < now() - interval '1 day'
      and not exists (select 1 from public.exhibit_revisions r where r.id = a.revision_id);
revoke all on public.exhibit_media_cleanup_candidates from public, anon, authenticated;
