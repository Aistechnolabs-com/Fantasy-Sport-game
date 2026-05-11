const config = require("../../../config/constants");
const helper = require('../../../helper/helper');

module.exports = (services, model) => {
  const module = {};

  //user managment table
  module.useManagementView = async (req, res) => {
    try {
      console.log(`Sub Admin Management View User Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/subadmin-management/subadmin-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "subadmin-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Sub Admin Management View User Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.userTable = async (req, res) => {
    try {
      console.log(`Sub Admin Management User Table Api Called :`); //JSON.stringify(req.query,null,2)
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // const search = req.query.search.value;
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];
      // const columns = req.query.columns[req.query.order[0].column].data;
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];
      const countQuery = {
        isDeleted: false,
        isMainAdmin: false
      }
      const $match = {
        isDeleted: false,
        isMainAdmin: false
      }

      // if (search && search !== '*') {
      //   $match['$or'] = [
      //     { name: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "role.name": new RegExp(search, "i") }
      //   ];
      
      //   countQuery['$or'] = [
      //     { name: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "role.name": new RegExp(search, "i") }
      //   ];
      // } else if (search === '*') {
      //   $match = { _id: null }; 
      //   countQuery = {}; // No filters applied
      // }

      if (search) {
        // Escape special characters in the search string
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
        $match['$or'] = [
          { name: new RegExp(escapedSearch, "i") },
          { email: new RegExp(escapedSearch, "i") },
          { "role.name": new RegExp(escapedSearch, "i") }
        ];
      
        countQuery['$or'] = [
          { name: new RegExp(escapedSearch, "i") },
          { email: new RegExp(escapedSearch, "i") },
          { "role.name": new RegExp(escapedSearch, "i") }
        ];
      } 
      // else if (search === '*') {
      //   $match = { _id: null }; 
      //   countQuery = {}; // No filters applied
      // }



      //match
      pipeline.push({ "$match": $match });
      let $project = {
        _id: 1,
        name: 1,
        role: 1,
        status: 1,
        email: 1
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
      pipeline.push({ $skip: start })

      //limit
      pipeline.push({ $limit: length })
      const totalUserCount = await model.admin.countDocuments(countQuery);
      const result = await model.admin.aggregate(pipeline);
      console.log("Total Sub Admins", totalUserCount);
      console.log("Total Result", result.length);
      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalUserCount,
        'recordsFiltered': totalUserCount,
        'data': result
      });
    } catch (error) {
      console.log("Error in Sub Admin User Table Api :", error);
      req.flash("error", "Something went wrong while loading sub admin table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.userActionPage = async (req, res) => {
    try {
      console.log("User Action Page Called :", req.params);
      let { userId } = req.params;
      let user = '';
      let slug = "add";
      if (userId) {
        slug = "edit";
        
        user = await model.admin.findOne({ _id: userId, isDeleted: false }).select({ name: 1, email: 1, password: 1, status : 1, role : 1 });
        if (!user) {
          req.flash("error", "User not found!!");
          return res.redirect("/admin/subAdminManagement");
        }
        user.password = await user.decryptPassword();
      }
      const roles = await model.role.find({});

      console.log("Available Roles",roles.length);

      return res.render("admin/subadmin-management/userActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        user: user,
        roles: roles,
        alias: "subadmin-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in User Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/subAdminManagement");
    }
  }

  // add user
  module.addUser = async (req, res) => {
    try {
      console.log(`Sub Admin Management Add User Api Called :`, JSON.stringify(req.body,null,2));

      const { name, email, password, role, permissions = {}, status } = req.body;
      if (!name || !email || !password) {
        req.flash("error", "Required fields are missing to create user!");
        return res.redirect("/admin/subAdminManagement");
      }

      let existing = await model.admin.findOne({
        $or: [
          { name: name.trim() },
          { email: email.trim().toLowerCase(), isDeleted: false }
        ]
      })
      
      if (existing) {
        if (name.trim() == existing.name) {
          req.flash("error", "Username already exists!!");
        } else {
          req.flash("error", "Email already taken!!");
        }
        return res.redirect("/admin/subAdminManagement");
      }

      let roleDoc = {}

      if (role) {
        roleDoc = await model.role.findOne({_id : role});
        if (!roleDoc) {
          req.flash("error", "Role details not found!!");
          return res.redirect("/admin/subAdminManagement");
        }
      }

      const roleData = {};
      if (Object.keys(roleDoc).length) {
        roleData.id = roleDoc._id;
        roleData.name = roleDoc.name;
        roleData.active = true;
        roleData.permissions = permissions;
      }

      const user = await model.admin.create({
        name: name.trim(), 
        email: email.trim().toLowerCase(),
        role: roleData,
        status,
        password
      })
      if (!user) {
        req.flash("error", "User could not be added!!");
        return res.redirect("/admin/subAdminManagement");
      }


      req.flash("success", "User added succesfully!!");
      return res.redirect("/admin/subAdminManagement");
    } catch (error) {
      console.log("error in sub Admin Management add user", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/subAdminManagement");
    }
  }

  // add user
  module.editUser = async (req, res) => {
    try {
      console.log(`Sub Admin Management Edit User Api Called :`, req.body);

      const { name, role , userId, permissions, status } = req.body;
      if (!name || !userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.redirect("/admin/subAdminManagement");
      }

      const existing = await model.admin.findOne({
        _id: { $ne: userId },
        $or: [
          { name: name.trim() },
        ]
      })

      if (existing) {
        if (name.trim() == existing.name) {
          req.flash("error", "Username already exists!!");
        } else if (!existing.isDeleted) {
          req.flash("error", "User could not be edited!!");
          return res.redirect("/admin/subAdminManagement");
        }
      }

      let roleDoc = {}

      if (role) {
        roleDoc = await model.role.findOne({ _id: role });
        if (!roleDoc) {
          req.flash("error", "Role details not found!!");
          return res.redirect("/admin/subAdminManagement");
        }
      }

      const roleData = {};
      if (Object.keys(roleDoc).length) {
        roleData.id = roleDoc._id;
        roleData.name = roleDoc.name;
        roleData.active = true;
        roleData.permissions = permissions;
      }

      const user = await model.admin.findOneAndUpdate({ _id: userId }, { name, role: roleData, status },{new : true})
      if (!user) { //|| !user.modifiedCount || !user.matchedCount
        req.flash("error", "User could not be edited!!");
        return res.redirect("/admin/subAdminManagement");
      }
      
      const session = await model.session.findOneAndDelete({_id : user.sessionId});
      
      req.flash("success", "User edited succesfully!!");
      return res.redirect("/admin/subAdminManagement");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/subAdminManagement");
    }
  }

  // view user profile
  module.viewUser = async (req, res) => {
    try {
      const user = await model.admin.findOne({ _id: req.params.userId })
     
      if (!user) {
        req.flash("error", "User not found!!");
        return res.redirect("/admin/subAdminManagement");
      }
      user.password = await user.decryptPassword();
     
      let modules = [];
      if (user?.role?.id) {
        const role = await model.role.findOne({_id : user.role.id});
        if (role) {
          modules = role.modules;
        }
      }
      return res.render("admin/subadmin-management/viewUser.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        user: user,
        modules: modules,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "subadmin-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view User Profile :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/subAdminManagement");
    }
  }

  // delete user
  module.deleteUser = async (req, res) => {
    try {
      console.log(`Sub Admin Management Delete User Api Called :`, req.params);

      const { userId } = req.params;
      if (!userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.send("fail");
      }

      const user = await model.admin.findOneAndDelete({ _id: userId, isMainAdmin : false });
      if (!user) { //|| !user.modifiedCount || !user.matchedCount
        req.flash("error", "User could not be edited!!");
        return res.send("fail");
      }
      const session = await model.session.findOneAndDelete({ _id: user.sessionId });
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
      console.log(`Sub Admin Management Toggle User Status Api Called :`, req.params, req.body);
      let { userId } = req.params;
      if (!userId) {
        req.flash("error", "Required fields are missing to edit user!");
        return res.send("fail");
      }

      const user = await model.admin.findOneAndUpdate({ _id: userId }, { status: req.body.status },{new : true});
      if (!user) { //|| !user.modifiedCount || !user.matchedCount
        return res.status("fail");
      }
      if (user.status == "inactive") {
        await model.session.findOneAndDelete({ _id: user.sessionId });
      }
      return res.send("success");
    } catch (error) {
      console.log("Error while deleting user", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  module.checkExisting = async (req, res) => {
    try {
      console.log(`Sub Admin Management Check Existing Api Called :`, req.body, req.query);
      let query = {};
      if (req.query.userId) {
        query._id = { $ne: req.query.userId }
      }


      // if (req.body.type == "contact_no") {
      //   query.contact_no = `+${req.query.dialCode + req.body.contact_no}`;
      //   query.isDeleted = false;
      // } else 

      if (req.body.type == "name") {
        query.name = req.body.name;
      } else {
        query.email = req.body.email.toLowerCase();
        query.isDeleted = false;
      }
      let count = await model.admin.countDocuments(query);
    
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