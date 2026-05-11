const config = require("../../../config/constants.js");

module.exports = (services, model) => {
  const module = {};

  //cms managment page
  module.cmsManagementView = async (req, res) => {
    try {
      console.log(`CMS-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/cms-management/cms.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "cms-management",
        subalias: "",
      });
    } catch (error) {
      console.error("Error in CMS-Management Page Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  //cms managment table
  module.cmsTable = async (req, res) => {
    try {
      console.log(`CMS Table Api Called`);

      const cmsData = await model.cms.find({})

      return res.status(200).send({
        'draw': req.query.draw,
        'recordsTotal': cmsData.length,
        'recordsFiltered': cmsData.length,
        'data': cmsData
      });

    } catch (error) {
      console.error("Error in Contest-Management contest Table Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  //cms edit page
  module.editCMSPage = async (req, res) => {
    try {
      console.log(`CMS-Management Edit CMS Page Api Called : ${req.params.cmsId}`);
      const cmsData = await model.cms.findOne({ _id: req.params.cmsId });
      if (!cmsData) {
        req.flash("error", "CMS not found!!");
        return res.redirect("/admin/cmsManagment");
      }

      return res.render("admin/cms-management/editCMS.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        cmsData,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "cms-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error in CMS-Management Edit Page Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/cmsManagment");
    }
  }

  //cms edit api
  module.editCMS = async (req, res) => {
    try {
      console.log(`CMS-Management Edit CMS Api Called : ${req.params.cmsId}`);
      const { content } = req.body;
      const cmsUpdate = await model.cms.updateOne({_id : req.params.cmsId},{$set : {content}});
      if (cmsUpdate) {
        return res.status(200).send({
          status : "success",
          message : "CMS updated successfully."
        })
      }else{
        return res.status(400).send({
          status: "fail",
          message: "CMS not updated."
        })
      }
    } catch (error) {
      console.error("Error in CMS-Management Edit CMS Api", error);
      return res.status(500).send({
        status: "fail",
        message: "Something went wrong."
      })
    }
  }

  //faq managment table
  module.faqManagementView = async (req, res) => {
    try {
      console.log(`FAQ-Management View Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/faq-management/faq-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "faq-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in FAQ-Management View Table Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.faqTable = async (req, res) => {
    try {
      console.log(`FAQ-Management Table Api Called :`,); //JSON.stringify(req.query,null,2)
      let start = parseInt(req.query.start);
      let length = parseInt(req.query.length);
      // let search = req.query.search.value;
      let search = req?.query['search[value]']
      // let columns;
      // if(req.query.columns){
      //    columns = req?.query?.columns[req?.query?.order[0]?.column].data;
      // }
      let sort_mode = -1;
      // if (req.query.order[0]["dir"] == "asc") {
      //   sort_mode = 1;
      // }
      let pipeline = [];
      let countQuery = {}
      let $match = {}
      // if (search) {
      //   $match['question'] = new RegExp(search, "i")
      //   countQuery['question'] = new RegExp(search, "i")
      // }

      if (search) {
        // Escape special characters in the search string
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        $match['$or'] = [
          { question: new RegExp(escapedSearch, "i") },
        ];
      
        countQuery['$or'] = [
          { question: new RegExp(escapedSearch, "i") },
        ];
      } 
      //match
      pipeline.push({ "$match": $match });
      let $project = {
        _id: 1,
        question: 1,
        answer: 1,
        status: 1,
      }

      //project
      pipeline.push({ "$project": $project });

      // //sort
      // pipeline.push({
      //   // $sort: {
      //   //   [columns]: sort_mode,
      //   // }
      // })

      //skip
      pipeline.push({ $skip: start })

      //limit
      pipeline.push({ $limit: length })
      const totalFAQCount = await model.faq.countDocuments(countQuery);
      const result = await model.faq.aggregate(pipeline);

      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalFAQCount,
        'recordsFiltered': totalFAQCount,
        'data': result
      });

    } catch (error) {
      console.log("Error in FAQ-Management User Table Api :", error);
      req.flash("error", "Something went wrong while loading faq table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.faqActionPage = async (req, res) => {
    try {
      console.log("FAQ Action Page Called :", req.params);
      let { faqId } = req.params;
      let faq = '';
      let slug = "add";
      if (faqId) {
        slug = "edit";
        
        faq = await model.faq.findOne({ _id: faqId});
        if (!faq) {
          req.flash("error", "FAQ not found!!");
          return res.redirect("/admin/faqManagement");
        }
      }

      return res.render("admin/faq-management/faqActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        faq: faq,
        alias: "faq-management",
        subalias: "",
      });

    } catch (error) {
      console.error("Error in FAQ Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/faqManagement");
    }
  }

  // add faq
  module.addFAQ = async (req, res) => {
    try {
      console.log(`FAQ-Management Add FAQ Api Called :`);

      let { question , answer , status } = req.body;
      if (!question || !answer || !status) {
        req.flash("error", "Required fields are missing to create faq!");
        return res.redirect("/admin/faqManagement");
      }

      const faq = await model.faq.create({
        question, answer, status
      })

      if (!faq) {
        req.flash("error", "FAQ could not be added!!");
        return res.redirect("/admin/faqManagement");
      }

      req.flash("success", "FAQ added succesfully!!");
      return res.redirect("/admin/faqManagement");
    } catch (error) {
      console.error("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/faqManagement");
    }
  }

  // add faq
  module.editFAQ = async (req, res) => {
    try {
      console.log(`FAQ-Management Edit FAQ Api Called :`);

      const { question , answer , status , faqId} = req.body;
      if (!question || !answer || !status) {
        req.flash("error", "Required fields are missing to edit faq!");
        return res.redirect("/admin/faqManagement");
      }

      const faq = await model.faq.updateOne({ _id: faqId }, { question, answer, status })
      if (!faq.acknowledged) {
        req.flash("error", "FAQ could not be edited!!");
        return res.redirect("/admin/faqManagement");
      }
      req.flash("success", "FAQ edited succesfully!!");
      return res.redirect("/admin/faqManagement");
    } catch (error) {
      console.error("error while editing faq", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/faqManagement");
    }
  }


  // delete faq
  module.deleteFAQ = async (req, res) => {
    try {
      console.log(`FAQ-Management Delete FAQ Api Called :`, req.params);

      let { faqId } = req.params;
      if (!faqId) {
        // req.flash("error", "Required fields are missing to delete!");
        return res.send("fail");
      }

      const faq = await model.faq.deleteOne({ _id: faqId });
      if (!faq.acknowledged) {
        // req.flash("error", "FAQ could not be deleted!!");
        return res.send("fail");
      }
      // req.flash("success", "FAQ deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting faq", error);
      // req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update faq status
  module.toggleFAQStatus = async (req, res) => {
    try {
      console.log(`FAQ-Management Toggle FAQ Status Api Called :`, req.params, req.body);
      let { faqId } = req.params;
      if (!faqId) {
        // req.flash("error", "Required fields are missing to update status!");
        return res.send("fail");
      }

      const faq = await model.faq.updateOne({ _id: faqId }, { status: req.body.status });
      if (!faq.acknowledged) {
        return res.status("fail");
      }
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting user", error);
      // req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }


  return module
};