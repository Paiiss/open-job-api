exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable("users", {
    id: "id",
    full_name: { type: "VARCHAR(100)", notNull: true },
    email: { type: "VARCHAR(255)", notNull: true, unique: true },
    password_hash: { type: "TEXT", notNull: true },
    role: { type: "VARCHAR(50)", notNull: true, default: "user" },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createTable("companies", {
    id: "id",
    name: { type: "VARCHAR(255)", notNull: true },
    location: { type: "VARCHAR(255)" },
    description: { type: "TEXT" },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createTable("categories", {
    id: "id",
    name: { type: "VARCHAR(255)", notNull: true },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createTable("jobs", {
    id: "id",
    title: { type: "VARCHAR(255)", notNull: true },
    description: { type: "TEXT" },
    company_id: {
      type: "INTEGER",
      notNull: true,
      references: "companies",
      onDelete: "CASCADE",
    },
    category_id: {
      type: "INTEGER",
      notNull: true,
      references: "categories",
      onDelete: "CASCADE",
    },
    location: { type: "VARCHAR(255)" },
    salary_min: { type: "INTEGER" },
    salary_max: { type: "INTEGER" },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createTable("applications", {
    id: "id",
    user_id: {
      type: "INTEGER",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    job_id: {
      type: "INTEGER",
      notNull: true,
      references: "jobs",
      onDelete: "CASCADE",
    },
    status: { type: "VARCHAR(30)", notNull: true, default: "pending" },
    note: { type: "TEXT" },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
    updated_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createConstraint("applications", "applications_user_job_unique", {
    unique: ["user_id", "job_id"],
  });

  pgm.createTable("bookmarks", {
    id: "id",
    user_id: {
      type: "INTEGER",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    job_id: {
      type: "INTEGER",
      notNull: true,
      references: "jobs",
      onDelete: "CASCADE",
    },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createConstraint("bookmarks", "bookmarks_user_job_unique", {
    unique: ["user_id", "job_id"],
  });

  pgm.createTable("documents", {
    id: "id",
    user_id: {
      type: "INTEGER",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    file_name: { type: "VARCHAR(255)", notNull: true },
    file_path: { type: "TEXT", notNull: true },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });

  pgm.createTable("authentications", {
    id: "id",
    user_id: {
      type: "INTEGER",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    token: { type: "TEXT", notNull: true },
    created_at: {
      type: "TIMESTAMP",
      notNull: true,
      default: pgm.func("current_timestamp"),
    },
  });
};

exports.down = (pgm) => {
  pgm.dropTable("authentications");
  pgm.dropTable("documents");
  pgm.dropTable("bookmarks");
  pgm.dropTable("applications");
  pgm.dropTable("jobs");
  pgm.dropTable("categories");
  pgm.dropTable("companies");
  pgm.dropTable("users");
};
