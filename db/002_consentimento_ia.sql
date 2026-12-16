alter table profiles add column ai_consent_at timestamptz;
create index on weights(user_id, day desc);
create index on member_challenges(day);
