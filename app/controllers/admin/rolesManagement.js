const config = require("../../../config/constants");
const { toObjId } = require("../../../helper/helper.js");

const modulesData = [
  {
    key: "userManagement",
    name: 'User Management'
  },
  {
    key: "contestManagement",
    name: 'Contest Management'
  },
  /* {
    key: "gameManagement",
    name: 'Game Management'
  }, */
  {
    key: "carouselManagement",
    name: 'Carousel Management'
  },
  {
    key: "templatesManagement",
    name: 'Templates Management'
  },
  {
    key: "fantasyPointsManagement",
    name: 'Fantasy Points Management'
  },
  {
    key: "notificationManagement",
    name: 'Notification Management'
  },
  {
    key: "kycManagement",
    name: 'kyc Management'
  },
  {
    key: "transactionManagement",
    name: 'Transaction Management'
  },
  {
    key: "walletManagement",
    name: 'wallet Management'
  },
  {
    key: "referralManagement",
    name: 'Referral Management'
  },
  {
    key: "cmsManagement",
    name: 'CMS Management'
  },
  {
    key: "faqManagement",
    name: 'FAQ Management'
  }
]
    

module.exports = (services, model) => {
  const module = {};

  //role managment page
  module.roleManagementView = async (req, res) => {
    try {
      console.log(`Role Management View Role Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/role-management/roles.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "role-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in Sub Admin Management View User Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }
  //role table
  module.roleTable = async (req, res) => {
    try {

      console.log(`Role Table Api Called :`); //JSON.stringify(req.query,null,2)
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      // let search = req.query.search.value;
      let search = req?.query['search[value]'];
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];
      // const columns = req.query.columns[req.query.order[0].column].data;
      let sort_mode = -1;
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];
      const countQuery = {};
      const $match = {};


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

      //match
      pipeline.push({ "$match": $match });

      pipeline.push({
        "$lookup": {
          "from": "admins",
          "localField": "_id",
          "foreignField": "role.id",
          "as": "roleCount"
        }
      })

      const $project = {
        _id: 1,
        name: 1,
        roleCount : {
          $size : "$roleCount"
        }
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

      const totalRoleCount = await model.role.countDocuments(countQuery);
      const result = await model.role.aggregate(pipeline);
      console.log("Total Roles", totalRoleCount);
      console.log("Total Result", result.length);
      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalRoleCount,
        'recordsFiltered': totalRoleCount,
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

  //role action page
  module.roleActionPage = async (req, res) => {
    try {
      console.log("Role Action Page Called :", req.params);
      const { roleId } = req.params;
      let role = null;
      let slug = "add";
      if (roleId) {
        slug = "edit";
      
        role = await model.role.findOne({ _id: roleId});
        if (!role) {
          req.flash("error", "Role not found!!");
          return res.redirect("/admin/roleManagement");
        }
      }
      return res.render("admin/role-management/roleActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        role: role,
        modules: modulesData,
        alias: "role-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in Role Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/roleManagement");
    }
  }

  // add role
  module.addRole = async (req, res) => {
    try {
      console.log(`Roles Management Add Role Api Called :`, req.body);

      const { name , modules } = req.body;
      if (!name || !modules || !Array.isArray(modules) || !modules.length) {
        req.flash("error", "Required fields are missing to create role!");
        return res.redirect("/admin/roleManagement");
      }

      const finalModules = modulesData.filter(module => (modules.findIndex(data => data === module.key) >= 0));

      const role = await model.role.create({
        name: name.trim(),
        modules: finalModules
      })
      if (!role) {
        req.flash("error", "Role could not be created!!");
        return res.redirect("/admin/roleManagement");
      }

      

      req.flash("success", "Role created succesfully!!");
      return res.redirect("/admin/roleManagement");
    } catch (error) {
      console.log("error in Role Management add Role", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/roleManagement");
    }
  }

  // edit role
  module.editRole = async (req, res) => {
    try {
      console.log(`Role Management Edit Role Api Called :`, req.body);

      const { name, modules, roleId } = req.body;
      if (!name || !roleId || !modules || !Array.isArray(modules) || !modules.length) {
        req.flash("error", "Required fields are missing to edit role!");
        return res.redirect("/admin/roleManagement");
      }

      const finalModules = modulesData.filter(module => (modules.findIndex(data => data === module.key) >= 0));
      

      const role = await model.role.findOneAndUpdate({ _id: roleId }, {
        $set : {
          name : name,
          modules : finalModules
        }
      })

      if (!role) {
        req.flash("error", "Role could not be edited!!");
        return res.redirect("/admin/roleManagement");
      }

      const oldModules = role.modules;

      const removedModules = oldModules.filter(module => finalModules.findIndex(newModule => newModule.key === module.key) < 0);

      if (removedModules.length) {
        const query = {
          'role.id': role._id
        }
        const updateQuery = {
          $unset : {}
        };

        removedModules.forEach(module => {
          updateQuery['$unset'][`role.permissions.${module.key}`] = 1;
        });

        const updatedUsers = await model.admin.updateMany(query, updateQuery)
        await model.session.deleteMany({"session.role.id" : role._id.toString()})
        
      }

      req.flash("success", "Role edited succesfully!!");
      return res.redirect("/admin/roleManagement");
    } catch (error) {
      console.log("error while editing the role.", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/roleManagement");
    }
  }

  // view role
  module.viewRole = async (req, res) => {
    try {
      const role = await model.role.findOne({ _id: req.params.roleId })
     
      if (!role) {
        req.flash("error", "Role not found!!");
        return res.redirect("/admin/roleManagement");
      }
      return res.render("admin/role-management/viewRole.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        role: role,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "role-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view User Profile :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/roleManagement");
    }
  }

  // delete role
  module.deleteRole = async (req, res) => {
    try {
      console.log(`Sub Admin Management Delete User Api Called :`, req.params);

      let { roleId } = req.params;
      if (!roleId) {
        req.flash("error", "Required fields are missing to delete role!");
        return res.send("fail");
      }

      const removedRolesFromUsers = await model.admin.updateMany({ isMainAdmin: false, "role.id": toObjId(roleId) },{
        $set : { role : {} }
      })

     

      await model.session.deleteMany({ "session.role.id": roleId })
      if (removedRolesFromUsers.acknowledged) {
        const role = await model.role.deleteOne({ _id: roleId });
        if (!role.acknowledged) {
          req.flash("error", "Role could not be edited!!");
          return res.send("fail");
        }
        req.flash("success", "Role deleted succesfully!!");
        return res.send("success");
      }else{
        req.flash("error", "Could not remove role from the users!!");
        return res.send("fail");
      }

      
    } catch (error) {
      console.log("Error while deleting role", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  module.roleAssignedUsers = async (req, res) => {
    try {
      console.log(`roleAssignedUsers Table Api Called :`,req.params);
      const start = parseInt(req.query.start);
      const length = parseInt(req.query.length);
      const columns = req.query.columns[req.query.order[0].column].data;
      const { roleId } = req.params;
      let sort_mode = -1;
      if (req.query.order[0]["dir"] == "asc") {
        sort_mode = 1;
      }
      const pipeline = [];
      const $match = {
        isDeleted: false,
        isMainAdmin: false,
        "role.id": toObjId(roleId)
      }

      //match
      pipeline.push({ "$match": $match });
      const $project = {
        _id: 1,
        name: 1,
        role: 1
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

      const totalUserCount = await model.admin.countDocuments($match);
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
      console.log("Error in roleAssignedUsers Api :", error);
      req.flash("error", "Something went wrong while loading roleAssignedUsers!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  // update user role status
  module.toggleUserRoleStatus = async (req, res) => {
    try {
      console.log(`Toggle Sub Admin User Role Status Api Called :`, req.params, req.body);
      const { userId } = req.params;
      if (!userId) {
        req.flash("error", "Required fields are missing to edit user role!");
        return res.send("fail");
      }

      const status = (req.body.status == "active") || false;
      const user = await model.admin.updateOne({ _id: userId, isMainAdmin: false }, { $set: { 'role.active': status } });
      if (!user.acknowledged) { //|| !user.modifiedCount || !user.matchedCount
        return res.status("fail");
      }
      if (!status) {
        await model.session.findOneAndDelete({ "session.admin._id": userId });
      }
      return res.send("success");
    } catch (error) {
      console.log("Error while changing user role status", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  //remove user from role
  module.removeUserFromRole = async (req, res) => {
    try {
      console.log("Remove User From Role Called :", req.params);
      const { userId } = req.params;
      const updatedAdmin = await model.admin.findOneAndUpdate({ _id: toObjId(userId) },{ $set : { role : {} }},{new : true});
      
      if (!updatedAdmin) {
        return res.status(304).json({ status: 'fail' , messgage : "Role not removed from user."});
      }
      await model.session.findOneAndDelete({ _id: updatedAdmin.sessionId });
      return res.status(204).json({status : 'success', message : "Role removed from user."});
    } catch (error) {
      console.log("error in removeUserFromRole", error);
      // req.flash("error", "Something went wrong!!");
      return res.status(500).json({ status: 'fail', messgage: "Something went wrong." });
    }
  }

  return module
};