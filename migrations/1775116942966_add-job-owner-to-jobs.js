exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.addColumns("jobs", {
    owner_id: {
      type: "INTEGER",
      references: "users",
      onDelete: "CASCADE",
    },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns("jobs", {
    owner_id: true,
  });
};
