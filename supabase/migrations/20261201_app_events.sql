-- アプリ内の操作のうち、Supabase に行が残らないものを記録する。
--
-- 背景：精算結果の「コピー」が実際に使われているのかが分からず、
-- コピー文にアプリ名を載せる施策の効果を判断できなかった。
-- ルームや参加者の集計を汚さないよう、専用のテーブルに分ける。
--
-- 氏名・金額などの中身は一切入れない。何を押したかと、その規模だけ。
--
-- 適用方法: Supabase ダッシュボード → SQL Editor にそのまま貼り付けて実行する。

create table if not exists public.nomikai_seisan_app_events (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  -- 端末ごとのランダムID（lib/deviceId.ts）。実機のIDやIDFAではない。
  device_id   text,
  -- 'copy_result' / 'copy_table' など。増やすときはここにコメントを足す。
  event       text not null check (char_length(event) <= 64),
  -- 参加者数など、解釈に必要な最小限の値だけ。個人情報は入れない。
  detail      jsonb,
  app_version text,
  platform    text
);

create index if not exists nomikai_seisan_app_events_created_at_idx
  on public.nomikai_seisan_app_events (created_at desc);

create index if not exists nomikai_seisan_app_events_event_idx
  on public.nomikai_seisan_app_events (event, created_at desc);

alter table public.nomikai_seisan_app_events enable row level security;

-- feedback テーブルと同じ考え方で、アプリ（anon）からは INSERT のみ。
-- SELECT ポリシーを作らないことで、アプリから他端末の記録を読めないようにする。
drop policy if exists "app_events_insert_anon" on public.nomikai_seisan_app_events;
create policy "app_events_insert_anon"
  on public.nomikai_seisan_app_events
  for insert to anon
  with check (char_length(btrim(event)) > 0);
