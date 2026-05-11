const config = require("../../../config/constants");
const helper = require("../../../helper/helper");
const adminServices = require("../../services/adminServices");
const nunjucks = require("nunjucks");
// const bcrypt = require("bcrypt");

module.exports = (services, model) => {
  const module = {};

  //login page render
  module.loginView = async (req, res) => {
    try {
      let isDefaultUser = null;
      isDefaultUser = await adminServices.getAdminData({});

      if (isDefaultUser == null || isDefaultUser.length == 0) {
        const defaultUserLogin = {
          email: process.env.defaultAdminLogin_email,
          firstName: process.env.defaultAdminLogin_firstName,
          lastName: process.env.defaultAdminLogin_lastName,
          contact_no: process.env.defaultAdminLogin_contactNo,
          password: process.env.defaultAdminLogin_password,
          role: process.env.defaultAdminLogin_role,
        };
        let insertedUser = {
          email: defaultUserLogin.email,
          firstName: "Admin",
          lastName: "Admin",
          contact_no: defaultUserLogin.contact_no,
          password: defaultUserLogin.password,
          role: defaultUserLogin.role,
          isMainAdmin: true,
        };
        const user = await adminServices.insertAdminData(insertedUser);
      }
      let email = "";
      let password = "";
      if (req.session.adminRemember) {
        email = req.session.adminRemember.email;
        password = req.session.adminRemember.password;
      }
      email = req.cookies.rememberedEmail || "";
      password = req.cookies.rememberedPassword || "";
      res.render("admin/auth/login", {
        auth: req.session,
        config: config[process.env.connectionType],
        email: email,
        password: password,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "login",
        subalias: "",
      });
    } catch (error) {
      console.log("error", error);
    }
  };

  //login authnetication
  module.loginPost = async (req, res) => {
    try {
      let { email, password, remember } = req.body;
      if (remember) {
        // Set cookies to remember email and password if "Remember Me" is checked
        res.cookie("rememberedEmail", email, {
          maxAge: 30 * 24 * 60 * 60 * 1000,
        }); // 30 days
        res.cookie("rememberedPassword", password, {
          maxAge: 30 * 24 * 60 * 60 * 1000,
        }); // 30 days
      } else {
        // Clear the cookies if "Remember Me" is not checked
        res.clearCookie("rememberedEmail");
        res.clearCookie("rememberedPassword");
      }
      
      const user = await model.admin
        .findOne({ email: email, isDeleted: false })
        .select({ contact_no: 0 });
      if (user) {
        if(user?.status == "inactive"){
          req.flash("error", "Your account is inactive!");
          return res.redirect("/admin");
        }
        // const validPassword = await bcrypt.compare(password, user.password)
        if ((await user.decryptPassword()) === password) {
          if (req.body.remember) {
            req.session.adminRemember = {
              email: email,
              password: password,
            };
          } else {
            req.session.adminRemember = {};
          }
          req.session.admin = JSON.parse(JSON.stringify(user));
          if (user.isMainAdmin) {
            req.session.admin.permissions = [];
          } else if (user?.role?.permissions) {
            req.session.admin.permissions = Object.keys(
              user?.role?.permissions
            );
          } else {
            req.session.admin.permissions = [];
          }

          await req.session.save();
          await model.admin.updateOne(
            { _id: user._id },
            { sessionId: req.sessionID }
          );
          req.flash("success", "Login Successfully");
          return res.redirect("/admin/dashboard");
        } else {
          console.log("login controller error");
          req.flash("error", "Invalid Credentials!");
          return res.redirect("/admin");
        }
      } else {
        console.log("user not found");
        req.flash("error", "Invalid Credentials!");
        return res.redirect("/admin");
      }
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin");
    }
  };

  //forget password page render
  module.forgetPasswordView = async (req, res) => {
    try {
      let { email } = req.query;
      return res.render("admin/auth/forgetPassword", {
        auth: req.session,
        config: config[process.env.connectionType],
        email: email,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "forgetPassword",
        subalias: "",
      });
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin");
    }
  };

  //forget password email send
  module.forgetPasswordPost = async (req, res) => {
    const emailId = req.body.email;
    try {
      if (emailId != "" && emailId != null) {
        const admin = await adminServices.getOneByData({ email: emailId });
        if (admin) {
          const uid = admin._id.toString();
          const pswd = admin.password;
          const dt = new Date();

          const resetId = helper.enc(pswd, uid, dt);
          const resetLink = `${
            config[process.env.connectionType].baseUrl
          }/admin/resetPassword?id=${resetId}`;
          const html = nunjucks.render(
            `./templates/adminResetPasswordEmail.njk`,
            {
              config: config[process.env.connectionType],
              link: resetLink,
              username: admin.name,
            }
          );
          const mailOptions = {
            to_email: emailId,
            subject: "Draft Monkey : Forgot Password",
            message: html,
          };
          await helper.sendMail(mailOptions);

          req.flash(
            "success",
            "Password reset link sent to your email address."
          );
          res.redirect(`/admin/forgetPassword?email=${emailId}`);
        } else {
          req.flash("error", "User does not exist.");
          res.redirect(`/admin/forgetPassword?email=${emailId}`);
        }
      } else {
        req.flash("error", "Please enter email address.");
        return res.redirect(`/admin/forgetPassword?email=${emailId}`);
      }
    } catch (err) {
      console.log("forgot password:::::::::::>> err:", err);
      req.flash("error", "Something went wrong.");
      return res.redirect(`/admin/forgetPassword?email=${emailId}`);
    }
  };

  //reset password page view from email view
  module.resetPasswordView = async (req, res) => {
    try {
      const txt = req.query.id;
      if (txt && txt != "") {
        const obj = helper.dec(txt);

        if (obj && obj.id && obj.pswd && obj.time) {
          const dt = new Date();
          const linkDate = new Date(parseInt(obj.time));

          const diff = helper.getTimeDiff(linkDate, dt, "minute");
          
          if (diff <= 5) {
            //if link clicked within 5 minutes else link expires
            const userDetail = await adminServices.getByData({
              _id: obj.id,
              password: obj.pswd,
            });

            if (userDetail) {
              return res.render("admin/auth/resetPassword", {
                title: "Reset Password",
                error: req.flash("error"),
                success: req.flash("success"),
                config: config[process.env.connectionType],
                id: req.query.id,
              });
            } else {
              //user not found
              console.log('resetPassword---11------>>>"user not found"');
              res.send("link is invalid or expired");
            }
          } else {
            //link expires
            console.log("Reset Password Link Expired");
            return res.send("link expired");
          }
        } else {
          //invalid link
          console.log('resetPassword--------->>>>"invalid link"');
          res.send("invalid link");
        }
      } else {
        //broken link
        console.log('resetPassword--------->>>"broken link"');
        res.send("broken link");
      }
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin");
    }
  };

  //reset password from email link
  module.resetPasswordPost = async (req, res) => {
    try {
      console.log("resetPasswordPost------------>>>req.body: ", req.body);
      const resetId = req.body.id;
      if (resetId) {
        const obj = helper.dec(resetId);
        
        if (obj && obj.id && obj.pswd && obj.time) {
          const dt = new Date();
          const linkDate = new Date(parseInt(obj.time));

          const diff = helper.getTimeDiff(linkDate, dt, "minute");
          if (diff <= 55) {
            //if link clicked within 5 minutes else link expires
            const userDetail = await adminServices.getByData({ _id: obj.id });
            if (userDetail) {
              if (req.body.password != req.body.ConfirmPassword) {
                console.log("Password and Confirm password should be same");
                req.flash(
                  "error",
                  "Password and Confirm password should be same"
                );
                return res.redirect("/admin/resetPassword?id=" + resetId);
              } else {
                // const newPassword = await bcrypt.hash(req.body.password, await bcrypt.genSalt(10))
                await adminServices.updateAdminPassword(
                  { _id: obj.id },
                  { $set: { password: req.body.password } }
                );
                req.flash("success", "Password change successfully.");
                res.redirect("/admin");
              }
            } else {
              //user not found
              req.flash("error", "Link is invalid or expired");
              res.redirect("/admin/resetPassword?id=" + resetId);
            }
          } else {
            //link expires
            req.flash("error", "Sorry! link is expired");
            res.redirect("/admin/resetPassword?id=" + resetId);
          }
        } else {
          req.flash("error", "Something went wrong...");
          res.redirect("/admin/resetPassword?id=" + resetId);
        }
      } else {
        req.flash("error", "Oops! something went wrong...");
        res.redirect("/admin/resetPassword");
      }
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin");
    }
  };

  // admin setting page
  module.profileView = async (req, res) => {
    try {
      const adminData = await adminServices.getOneByData({
        _id: req.session.admin._id,
      });
      await res.render("admin/auth/profileSetting", {
        auth: req.session,
        adminData: adminData,
        config: config[process.env.connectionType],
        // setting: setting,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "profile",
        subalias: "",
      });
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  };

  // update profile details
  module.updateProfile = async (req, res) => {
    try {
      const admin = req.session.admin;
      const { name, email } = req.body;
      let updateQuery = { name: name, email: email };
      if (req.file) {
        updateQuery["profile"] = `/uploads/${req.file.filename}`;
      }
      const exists = await model.admin.countDocuments({
        _id: { $ne: admin._id },
        email: email,
      });
      if (exists) {
        req.flash("error", "Email is already taken.");
        return res.redirect("/admin/profile");
      }
      const updatedAdmin = await model.admin.findByIdAndUpdate(
        admin._id,
        updateQuery,
        { new: true }
      );
     
      req.flash("success", "Profile details updated successfully");
      return res.redirect("/admin/profile");
     
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/profile");
    }
  };

  // change password
  module.changeAdminPassword = async (req, res) => {
    try {
      // const admin = req.session.admin
      const admin = await adminServices.getOneByData({
        _id: req.session.admin._id,
      });
      const { current_password, new_password } = req.body;

      const originalPassword = await admin.decryptPassword();
     
      if (originalPassword === current_password) {
        // const hash_password = await bcrypt.hash(new_password, await bcrypt.genSalt(10))
        const updatedAdmin = await adminServices.updateAdminPassword(
          { _id: admin._id },
          { $set: { password: new_password } }
        );

        console.log("Password changed successfully");
        req.flash("success", "Password changed successfully");
        return res.redirect("/admin/profile");
      } else {
        console.log("Current password is not valid");
        req.flash("error", "Current password is not valid!");
        return res.redirect("/admin/profile");
      }
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/profile");
    }
  };

  //logout
  module.logout = async (req, res) => {
    try { 
      delete req.session.admin;
      // req.session.destroy();
      req.session.save((error) => {
        if (!error) {
          console.log("logout successful");
          req.flash("success", "Logout Successfully");
          res.status(200).send("success");
        }
      });
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.send("error");
    }
  };

  return module;
};
