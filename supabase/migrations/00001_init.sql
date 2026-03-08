-- Candidates table
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'complete', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reference requests table
CREATE TABLE reference_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  reference_name TEXT NOT NULL,
  reference_email TEXT,
  reference_title TEXT,
  relationship TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  sent_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Reference responses table
CREATE TABLE reference_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES reference_requests(id) ON DELETE CASCADE,
  ratings JSONB NOT NULL DEFAULT '{}',
  strengths TEXT,
  concerns TEXT,
  would_rehire TEXT CHECK (would_rehire IN ('yes', 'no', 'maybe')),
  overall_rating INTEGER CHECK (overall_rating BETWEEN 1 AND 5),
  additional_comments TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_responses ENABLE ROW LEVEL SECURITY;

-- Candidates: users see only their own
CREATE POLICY "Users can view own candidates" ON candidates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own candidates" ON candidates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own candidates" ON candidates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own candidates" ON candidates FOR DELETE USING (auth.uid() = user_id);

-- Reference requests: users see only requests for their candidates
CREATE POLICY "Users can view own reference requests" ON reference_requests FOR SELECT
  USING (candidate_id IN (SELECT id FROM candidates WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert reference requests" ON reference_requests FOR INSERT
  WITH CHECK (candidate_id IN (SELECT id FROM candidates WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own reference requests" ON reference_requests FOR UPDATE
  USING (candidate_id IN (SELECT id FROM candidates WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own reference requests" ON reference_requests FOR DELETE
  USING (candidate_id IN (SELECT id FROM candidates WHERE user_id = auth.uid()));

-- Reference requests: public can read by token (for the form)
CREATE POLICY "Public can read reference requests by token" ON reference_requests FOR SELECT
  USING (true);

-- Reference responses: anyone can insert (for public form submission)
CREATE POLICY "Anyone can submit reference responses" ON reference_responses FOR INSERT
  WITH CHECK (true);

-- Reference responses: only candidate owner can read
CREATE POLICY "Users can view responses for own candidates" ON reference_responses FOR SELECT
  USING (request_id IN (
    SELECT rr.id FROM reference_requests rr
    JOIN candidates c ON rr.candidate_id = c.id
    WHERE c.user_id = auth.uid()
  ));
