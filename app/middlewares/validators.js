const joi = require("joi");

module.exports = (model) => {

  const module = {};

  module.userRegistrationValidate = async (req, res, next) => {
    const userRegisterSchema = joi.object({
      username: joi.string().trim().min(5).max(30).required()
        .messages({
          'string.empty': "Username is required",
          'string.min': "Username must be at least 5 characters long",
          'string.max': "Username cannot be more than 30 characters long"
        }),
      email: joi.string().email().required()
        .messages({
          'string.empty': "Email address is required",
          'string.email': 'Please enter a valid email address',
        }),
      firstName: joi.string().trim().min(3).max(30).required()
        .messages({
          'string.empty': "First Name is required",
          'string.min': "First Name must be at least 3 characters long",
          'string.max': "First Name cannot be more than 30 characters long"
        }),
      lastName: joi.string().trim().min(3).max(30).required()
        .messages({
          'string.empty': "Last Name is required",
          'string.min': "Last Name must be at least 3 characters long",
          'string.max': "Last Name cannot be more than 30 characters long"
        }),
      dob: joi.string().trim().required()
        .messages({
          'string.empty': "Date of Birth is required"
        }),
      address: joi.string().required()
        .messages({
          'string.empty': "Address is required"
        }),
      zip: joi.string().required()
        .messages({
          'string.empty': "Zip is required"
        }),
      // password: joi
      //   .string()
      //   .regex(/[a-zA-Z0-9\s]{5,30}/)
      //   .required()
      //   .messages({
      //     'string.empty': "Password is required",
      //     'string.pattern.base': "Password must be at least 5 characters long"
      //   }),
      password: joi
        .string()
        // .regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{5,}$/)
        .required()
        .trim()
        .min(6)
        .messages({
          'string.empty': "Password is required",
          'string.pattern.base': "Password must be at least 6 characters long"
        }),
      dial_code: joi.string().required()
        .messages({
          'string.empty': "Dial Code is required"
        }),
      contact_no: joi.string().required()
        .messages({
          'string.empty': "Mobile Number is required"
        }),
        referral_code: joi.string().allow('').optional().trim().min(6).max(6)
        .messages({
          'string.min': "Referral code must be at least 6 characters long",
          'string.max': "Referral code cannot be more than 6 characters long"
        }),
      country: joi.string().allow('').optional().trim(),
      fcmToken: joi.string().allow('').optional().trim()
    });
    const validations = userRegisterSchema.validate(req.body, {
      allowUnknown: false,
      abortEarly: true,
    });
    if (validations.error) {
      res.status(400).send({
        status: "error",
        message:  validations.error.toString()?.split('ValidationError: ')?.[1] || validations.error.toString()
      })
    } else {
      next();
    }
  }

  module.usernamePasswordValidate = async (req, res, next) => {
    const usernameSchema = joi.object({
      username: joi.string().trim().min(5).max(30).required()
        .messages({
          'string.empty': "Username is required",
          'string.min': "Username must be at least 5 characters long",
          'string.max': "Username cannot be more than 30 characters long"
        }),
        password: joi
        .string()
        // .regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{5,}$/)
        .required()
        .trim()
        .min(6)
        .messages({
          'string.empty': "Password is required",
          'string.pattern.base': "Password must be at least 5 characters long"
        }),
        fcmToken: joi.string().allow('').optional().trim(),
        socketId: joi.string().allow('').optional().trim()
        // socketId: joi.string().required()
        // .messages({
        //   'any.required': "Socket ID is required"
        // })
    });
    const validations = usernameSchema.validate(req.body, {
      allowUnknown: false,
      abortEarly: true,
    });
    if (validations.error) {
      res.status(400).send({
        status: "error",
        message: validations.error.toString()?.split('ValidationError: ')?.[1] || validations.error.toString()
      })
    } else {
      next();
    }
  }

  module.usernameValidate = async (req, res, next) => {
    const usernameSchema = joi.object({
      username: joi.string().trim().min(5).max(30).required()
        .messages({
          'string.empty': "Username is required",
          'string.min': "Username must be at least 5 characters long",
          'string.max': "Username cannot be more than 30 characters long"
        })
    });
    const validations = usernameSchema.validate(req.body, {
      allowUnknown: false,
      abortEarly: true,
    });
    if (validations.error) {
      res.status(400).send({
        status: "error",
        message: validations.error.toString()?.split('ValidationError: ')?.[1] || validations.error.toString()
      })
    } else {
      next();
    }
  }

  return module
};
