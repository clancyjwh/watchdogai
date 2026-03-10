/*
  # Create WatchDog AI Dashboard Schema

  1. New Tables
    - `companies`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `description` (text)
      - `industry` (text)
      - `geographic_focus` (text)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `user_companies`
      - `user_id` (uuid, references profiles)
      - `company_id` (uuid, references companies)
      - `role` (text, default 'member')
      - `created_at` (timestamptz, default now())
      - Primary key: (user_id, company_id)
    
    - `tracked_sources`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `name` (text, not null)
      - `url` (text, not null)
      - `category` (text)
      - `description` (text)
      - `rss_feed_url` (text)
      - `status` (text, default 'active')
      - `last_checked_at` (timestamptz)
      - `error_message` (text)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `topics`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `name` (text, not null)
      - `description` (text)
      - `is_custom` (boolean, default false)
      - `created_at` (timestamptz, default now())
    
    - `updates`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `source_id` (uuid, references tracked_sources)
      - `title` (text, not null)
      - `url` (text, not null)
      - `summary` (text)
      - `content_type` (text)
      - `relevance_score` (integer)
      - `ai_explanation` (text)
      - `recommended_actions` (text)
      - `published_at` (timestamptz)
      - `is_read` (boolean, default false)
      - `is_archived` (boolean, default false)
      - `created_at` (timestamptz, default now())
    
    - `update_topics`
      - `update_id` (uuid, references updates)
      - `topic_id` (uuid, references topics)
      - Primary key: (update_id, topic_id)
    
    - `favorites`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `update_id` (uuid, references updates)
      - `collection_name` (text)
      - `notes` (text)
      - `created_at` (timestamptz, default now())
    
    - `manual_scans`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `user_id` (uuid, references profiles)
      - `depth` (text)
      - `time_range` (text)
      - `priority` (text)
      - `credits_used` (integer)
      - `results_count` (integer, default 0)
      - `status` (text, default 'pending')
      - `started_at` (timestamptz)
      - `completed_at` (timestamptz)
      - `created_at` (timestamptz, default now())
    
    - `company_settings`
      - `company_id` (uuid, primary key, references companies)
      - `relevance_threshold` (integer, default 3)
      - `results_per_scan` (integer, default 10)
      - `analysis_depth` (text, default 'standard')
      - `delivery_frequency` (text, default 'weekly')
      - `delivery_method` (text, default 'dashboard')
      - `email_notifications` (boolean, default true)
      - `high_priority_alerts` (boolean, default true)
      - `auto_archive_days` (integer, default 30)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `subscriptions`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `tier` (text, not null)
      - `status` (text, default 'active')
      - `stripe_customer_id` (text)
      - `stripe_subscription_id` (text)
      - `manual_scan_credits` (integer, default 0)
      - `max_tracked_sources` (integer, default 3)
      - `current_period_start` (timestamptz)
      - `current_period_end` (timestamptz)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated access based on company membership
    - Ensure users can only access data for companies they belong to

  3. Important Notes
    - All tables use uuid primary keys
    - Companies are the main organizational unit
    - Users can belong to multiple companies
    - Updates are linked to sources and topics via junction tables
    - Manual scans track credit usage
    - Subscriptions manage billing and limits
*/

CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  industry text,
  geographic_focus text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_companies (
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, company_id)
);

CREATE TABLE IF NOT EXISTS tracked_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  url text NOT NULL,
  category text,
  description text,
  rss_feed_url text,
  status text DEFAULT 'active',
  last_checked_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  is_custom boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  source_id uuid REFERENCES tracked_sources(id) ON DELETE SET NULL,
  title text NOT NULL,
  url text NOT NULL,
  summary text,
  content_type text,
  relevance_score integer CHECK (relevance_score >= 1 AND relevance_score <= 5),
  ai_explanation text,
  recommended_actions text,
  published_at timestamptz,
  is_read boolean DEFAULT false,
  is_archived boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS update_topics (
  update_id uuid REFERENCES updates(id) ON DELETE CASCADE,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (update_id, topic_id)
);

CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  update_id uuid REFERENCES updates(id) ON DELETE CASCADE,
  collection_name text,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS manual_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  depth text,
  time_range text,
  priority text,
  credits_used integer,
  results_count integer DEFAULT 0,
  status text DEFAULT 'pending',
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS company_settings (
  company_id uuid PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  relevance_threshold integer DEFAULT 3,
  results_per_scan integer DEFAULT 10,
  analysis_depth text DEFAULT 'standard',
  delivery_frequency text DEFAULT 'weekly',
  delivery_method text DEFAULT 'dashboard',
  email_notifications boolean DEFAULT true,
  high_priority_alerts boolean DEFAULT true,
  auto_archive_days integer DEFAULT 30,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  tier text NOT NULL,
  status text DEFAULT 'active',
  stripe_customer_id text,
  stripe_subscription_id text,
  manual_scan_credits integer DEFAULT 0,
  max_tracked_sources integer DEFAULT 3,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracked_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE update_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their companies"
  ON companies FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = companies.id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert companies"
  ON companies FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their companies"
  ON companies FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = companies.id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = companies.id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read their company memberships"
  ON user_companies FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their company memberships"
  ON user_companies FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can read sources from their companies"
  ON tracked_sources FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = tracked_sources.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert sources for their companies"
  ON tracked_sources FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = tracked_sources.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update sources from their companies"
  ON tracked_sources FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = tracked_sources.company_id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = tracked_sources.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete sources from their companies"
  ON tracked_sources FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = tracked_sources.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read topics from their companies"
  ON topics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = topics.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert topics for their companies"
  ON topics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = topics.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update topics from their companies"
  ON topics FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = topics.company_id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = topics.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete topics from their companies"
  ON topics FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = topics.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read updates from their companies"
  ON updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = updates.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert updates for their companies"
  ON updates FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = updates.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update updates from their companies"
  ON updates FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = updates.company_id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = updates.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read update topics from their companies"
  ON update_topics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM updates
      JOIN user_companies ON user_companies.company_id = updates.company_id
      WHERE updates.id = update_topics.update_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert update topics for their companies"
  ON update_topics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM updates
      JOIN user_companies ON user_companies.company_id = updates.company_id
      WHERE updates.id = update_topics.update_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read their own favorites"
  ON favorites FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own favorites"
  ON favorites FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own favorites"
  ON favorites FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own favorites"
  ON favorites FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can read scans from their companies"
  ON manual_scans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = manual_scans.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert scans for their companies"
  ON manual_scans FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = manual_scans.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read settings from their companies"
  ON company_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = company_settings.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert settings for their companies"
  ON company_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = company_settings.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update settings from their companies"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = company_settings.company_id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = company_settings.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read subscriptions from their companies"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = subscriptions.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update subscriptions from their companies"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = subscriptions.company_id
      AND user_companies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_companies
      WHERE user_companies.company_id = subscriptions.company_id
      AND user_companies.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_user_companies_user_id ON user_companies(user_id);
CREATE INDEX IF NOT EXISTS idx_user_companies_company_id ON user_companies(company_id);
CREATE INDEX IF NOT EXISTS idx_tracked_sources_company_id ON tracked_sources(company_id);
CREATE INDEX IF NOT EXISTS idx_topics_company_id ON topics(company_id);
CREATE INDEX IF NOT EXISTS idx_updates_company_id ON updates(company_id);
CREATE INDEX IF NOT EXISTS idx_updates_source_id ON updates(source_id);
CREATE INDEX IF NOT EXISTS idx_updates_created_at ON updates(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_update_topics_update_id ON update_topics(update_id);
CREATE INDEX IF NOT EXISTS idx_update_topics_topic_id ON update_topics(topic_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_manual_scans_company_id ON manual_scans(company_id);
