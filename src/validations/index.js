const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("user", "admin").default("user"),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const logoutSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const companySchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  description: Joi.string().allow("").optional(),
});

const categorySchema = Joi.object({
  name: Joi.string().required(),
});

const jobSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow("").optional(),
  company_id: Joi.number().integer().required(),
  category_id: Joi.number().integer().required(),
  location: Joi.string().allow("").optional(),
  salary_min: Joi.number().integer().allow(null),
  salary_max: Joi.number().integer().allow(null),
});

/** Partial update for PUT /jobs/:id (Postman sends only changed fields). */
const jobUpdateSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow(""),
  company_id: Joi.number().integer(),
  category_id: Joi.number().integer(),
  location: Joi.string().allow(""),
  salary_min: Joi.number().integer().allow(null),
  salary_max: Joi.number().integer().allow(null),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required",
  });

const applicationSchema = Joi.object({
  user_id: Joi.any().optional(),
  job_id: Joi.number().integer().required(),
  status: Joi.string().valid("pending", "reviewed", "accepted", "rejected").default("pending"),
  note: Joi.string().allow("").optional(),
});

const userUpdateSchema = Joi.object({
  name: Joi.string().min(3).optional(),
  email: Joi.string().email().optional(),
}).min(1);

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
  companySchema,
  categorySchema,
  jobSchema,
  jobUpdateSchema,
  applicationSchema,
  userUpdateSchema,
};
