-- Resume table (main entity)
CREATE TABLE IF NOT EXISTS resumes (
  id TEXT PRIMARY KEY,
  selected_template TEXT DEFAULT 'modern',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Personal Info (1:1 with resume)
CREATE TABLE IF NOT EXISTS personal_info (
  id TEXT PRIMARY KEY,
  resume_id TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  linkedin TEXT DEFAULT '',
  website TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Experience (1:many with resume)
CREATE TABLE IF NOT EXISTS experiences (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT,
  is_current_role INTEGER DEFAULT 0,
  description TEXT DEFAULT '',
  highlights TEXT DEFAULT '[]',
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Education (1:many with resume)
CREATE TABLE IF NOT EXISTS education (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  field_of_study TEXT NOT NULL DEFAULT '',
  start_date TEXT DEFAULT '',
  end_date TEXT,
  gpa TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Skill Categories (1:many with resume)
CREATE TABLE IF NOT EXISTS skill_categories (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- Projects (1:many with resume)
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  technologies TEXT DEFAULT '[]',
  url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);
