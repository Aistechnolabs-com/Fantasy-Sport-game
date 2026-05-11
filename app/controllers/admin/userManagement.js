const config = require("../../../config/constants");
const helper = require('../../../helper/helper');

module.exports = (services, model) => {
  const module = {};

  //user managment table
  module.useManagementView = async (req, res) => {
    try {
      return res.render("admin/user-management/user-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "user-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in User-Management View User Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.userTable = async (req, res) => {
    try {
      let start = parseInt(req.query.start);
      let length = parseInt(req.query.length);
      let search = req?.query['search[value]']
      let order = req?.query['order[0][column]']
      let columns = req?.query[`columns[${order}][data]`];
   
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      let pipeline = [];
      let countQuery = {
        isDeleted: false
      }
      let $match = {
        isDeleted : false
      }
      // if (search && search !== '*') {
      //   $match['$or'] = [
      //     { username: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "contact_no": new RegExp(search, "i") },
      //     { type: new RegExp(search, "i") }
      //   ];
      
      //   countQuery['$or'] = [
      //     { username: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "contact_number": new RegExp(search, "i") },
      //     { type: new RegExp(search, "i") }
      //   ];
      // } else if (search === '*') {
     
      //   $match = { _id: null }; 
      //   countQuery = {}; // No filters applied
      // }

      if (search) {
        // Escape special characters in the search string
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
        $match['$or'] = [
          { username: new RegExp(escapedSearch, "i") },
          { email: new RegExp(escapedSearch, "i") },
          { "role.name": new RegExp(escapedSearch, "i") }
        ];
      
        countQuery['$or'] = [
          { username: new RegExp(escapedSearch, "i") },
          { email: new RegExp(escapedSearch, "i") },
          { "role.name": new RegExp(escapedSearch, "i") }
        ];
      } 


      //match
      pipeline.push({ "$match" : $match});
      let $project = {
        _id : 1,
        username: 1,
        type : 1,
        status : 1,
        contact_no : 1,
        email : 1,
        contact_verified:1
      }

      //project
      pipeline.push({ "$project": $project });

      //sort
      pipeline.push({
        $sort: {
          [columns]: sort_mode,
        }
      })

      //skip
      pipeline.push({$skip : start})

      //limit
      pipeline.push({$limit: length })
      const totalUserCount = await model.user.countDocuments(countQuery);
      const result = await model.user.aggregate(pipeline);
      console.log("Total Users", totalUserCount);
      console.log("Total Result", result.length);
      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalUserCount,
        'recordsFiltered': totalUserCount,
        'data': result
      });
    } catch (error) {
      console.log("Error in User-Management User Table Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.userActionPage = async (req,res) => {
    try {
      console.log("User Action Page Called :",req.params);
      let { userId } = req.params;
      let user = '';
      let slug = "add";
      if (userId) {
        slug = "edit";
        user = await model.user.findOne({ _id: userId, isDeleted: false }).select({ username : 1, email : 1, contact_no : 1});
        if (!user) {
          req.flash("error", "User not found!!");
          return res.redirect("/admin/userManagement");
        }
      }

      return res.render("admin/user-management/userActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        user: user,
        alias: "user-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in User Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/userManagement");
    }
  }

  // add user
  module.addUser = async (req, res) => {
    try {
      console.log(`User-Management Add User Api Called :`,req.body);

      let {username, contact_no, dial_code, email, password} = req.body;
      if (!username || !contact_no || !dial_code || !email || !password) {
        req.flash("error", "Required fields are missing to create user!");
        return res.redirect("/admin/userManagement");
      }

      if (!contact_no.trim().startsWith(`+${dial_code}`)) {
        contact_no = `+${dial_code + contact_no.trim()}`;
      }

      let existing = await model.user.findOne({
        $or : [
          { username: username.toLowerCase().trim(), isDeleted : false },
          { contact_no: contact_no, isDeleted : false },
          { email: email.trim().toLowerCase(), isDeleted : false }
        ]
      })
      if (existing) {
        if (username.trim() == existing.username) {
          req.flash("error", "Username already exists!!");
        } else if (existing.email = email.trim().toLowerCase()) {
          req.flash("error", "Email already taken!!");
        }else{
          req.flash("error", "Phone number already taken!!");
        }
        return res.redirect("/admin/userManagement");
      }

      const user = await model.user.create({ 
        username: username.toLowerCase().trim(), 
        dial_code: `+${dial_code}`,
        contact_no, 
        email: email.trim().toLowerCase(), 
        password,
        contact_verified : true,
        referCode : await helper.generateCode()
      })

      if (!user) {
        req.flash("error", "User could not be added!!");
        return res.redirect("/admin/userManagement");
      }

    
      const code = await helper.generateCode();
      
      //generate refercode document for this user
      const referCode = await model.referCode.create({
        userId: user._id,
        code,
        username:user?.username,
        email:user?.email
      })


      user.referId = referCode._id;
      await user.save();

      //Send Credentials to user via email
      const message = `<p> Greetings ! <br><br> Your Login Details for Draft Monkey : <br><br> Username : ${user.username}<br> Password : ${user.decryptPassword()} <br><br>Please dont't share these details with anyone.<br><br><big>Thanks and Regards</big><br> Draft Monkey and Co.`;
      const mailOptions = {
        to_email: user.email,
        subject: "Draft Monkey : Login Credentials.",
        message: message
      };
      
      helper.sendMail(mailOptions);

      req.flash("success", "User added succesfully!!");
      return res.redirect("/admin/userManagement");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/userManagement");
    }
  }

  // add user
  module.editUser = async (req, res) => {
    try {
      console.log(`User-Management Edit User Api Called :`, req.body);

      let { username, contact_no, dial_code, userId } = req.body;
      if (!username || !contact_no || !userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.redirect("/admin/userManagement");
      }

      if (!contact_no.trim().startsWith(`+${dial_code}`)) {
        contact_no = `+${dial_code + contact_no.trim()}`;
      }
      username=username.toLowerCase().trim();
      let existing = await model.user.findOne({
        _id : { $ne : userId },
        $and: [{ isDeleted: false },
          {
            $or: [
              { username: username },
              { contact_no: contact_no }
            ]
          }
        ],
        
      })

      if (existing) {
        if (username == existing.username) {
          req.flash("error", "Username already exists!!");
        }/*  else if (!existing.isDeleted) {
          req.flash("error", "User could not be added!!");
          return res.redirect("/admin/userManagement");
        } */
      }


      const user = await model.user.updateOne({ _id: userId }, { username, contact_no, dial_code })
      if (!user.acknowledged) { //|| !user.modifiedCount || !user.matchedCount
        req.flash("error", "User could not be edited!!");
        return res.redirect("/admin/userManagement");
      }
      req.flash("success", "User edited succesfully!!");
      return res.redirect("/admin/userManagement");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/userManagement");
    }
  }

  // view user profile
  module.viewUser = async (req, res) => {
    try {
      const user = await model.user.findOne({_id : req.params.userId})
      
      if (!user) {
        req.flash("error", "User not found!!");
        return res.redirect("/admin/userManagement");
      }
      user.password = await user.decryptPassword()
      return res.render("admin/user-management/viewUser.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        user: user,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "user-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view User Profile :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/userManagement");
    }
  }

  // add user
  module.deleteUser = async (req, res) => {
    try {
      console.log(`User-Management Delete User Api Called :`, req.params);

      let { userId } = req.params;
      if (!userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.send("fail");
      }

      const user = await model.user.updateOne({ _id: userId }, { isDeleted : true });
      if (!user.acknowledged) { //|| !user.modifiedCount || !user.matchedCount
        req.flash("error", "User could not be edited!!");
        return res.send("fail");
      }
      req.flash("success", "User deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.log("Error while deleting user", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update user status
  module.toggleUserStatus = async (req, res) => {
    try {
      console.log(`User-Management Toggle User Status Api Called :`, req.params,req.body);
      let { userId } = req.params;
      if (!userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.send("fail");
      }

      const user = await model.user.updateOne({ _id: userId }, { status : req.body.status });
      if (!user.acknowledged) { //|| !user.modifiedCount || !user.matchedCount
        return res.status("fail");
      }
      return res.send("success");
    } catch (error) {
      console.log("Error while deleting user", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update user profile
  module.updateUserProfile = async (req, res) => {
    try {
      const admin = req.session.admin
      const { name, email } = req.body
      let updateQuery = { name: name, email: email }
      if (req.file) {
        updateQuery['profile'] = `/uploads/${req.file.filename}`
      }
      const updatedAdmin = await adminServices.updateAdminData(
        { _id: admin._id },
        updateQuery
      );
      console.log("Profile details updated successfully", updatedAdmin);
      req.session.admin = updatedAdmin;
      req.flash("success", "Profile details updated successfully");
      return res.redirect("/admin/profile");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/profile");
    }
  }

  module.checkExisting = async (req, res) => {
    try {
      console.log(`User-Management Check Existing Api Called :`, req.body,req.query);
      let query = {};
      if (req.query.userId) {
        query._id = { $ne: req.query.userId }
      }
      if (req.body.type == "contact_no") {
        query.contact_no = `+${req.query.dialCode + req.body.contact_no}`;
        query.isDeleted = false;
      } else if (req.body.type == "username") {
        query.username = req.body.username.toLowerCase().trim();
        query.isDeleted = false;
      }else {
        query.email = req.body.email.toLowerCase().trim();
        query.isDeleted = false;
      }
      let count = await model.user.countDocuments(query);
      if (count) {
        return res.send("false");
      }
      return res.send("true");
    } catch (error) {
      console.log("error in user management checkExisting", error);
      return res.send("false");
    }
  }

  return module
};