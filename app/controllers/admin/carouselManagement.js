const config = require("../../../config/constants");
const helper = require("../../../helper/helper.js");

module.exports = (services, model) => {
  const module = {};

  //carousel managment table
  module.carouselManagementView = async (req, res) => {
    try {
      console.log(`carousel-Management View carousel Table Api Called by ${req.session.admin.name}`);
      return res.render("admin/carousel-management/carousel-table.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "carousel-management",
        subalias: "",
      });
    } catch (error) {
      console.log("Error in carouselManagement View Api", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/dashboard");
    }
  }

  module.carouselTable = async (req, res) => {
    try {
      console.log(`Carousel-Management User Table Api Called :`,);
      let start = parseInt(req.query.start);
      let length = parseInt(req.query.length);
      // let search = req.query.search.value;
      // let columns = req.query.columns[req.query.order[0].column].data;
      let search = req?.query['search[value]']
      let order = req?.query['order[0][column]'];
      let columns = req?.query[`columns[${order}][data]`];
      let sort_mode = -1;
      
      if (req.query['order[0][dir]'] == "asc") {
        sort_mode = 1;
      }
      let pipeline = [];
      let countQuery = {
        isDeleted: false
      }
      // let $match = {
      //   isDeleted: false
      // }
      // if (search) {
      //   $match['$or'] = [
      //     { username: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "contact_no": new RegExp(search, "i") },
      //     { type: new RegExp(search, "i") }
      //   ]

      //   countQuery['$or'] = [
      //     { username: new RegExp(search, "i") },
      //     { email: new RegExp(search, "i") },
      //     { "contact_number": new RegExp(search, "i") },
      //     { type: new RegExp(search, "i") }
      //   ]
      // }

      //match
      // pipeline.push({ "$match": $match });
      let $project = {
        _id: 1,
        image: 1,
        sequence: 1,
        status: 1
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
      const totalCarouselCount = await model.carousel.countDocuments(countQuery);
      const result = await model.carousel.aggregate(pipeline);
     
      return res.send({
        'draw': req.query.draw,
        'recordsTotal': totalCarouselCount,
        'recordsFiltered': result.length,
        'data': result
      });
    } catch (error) {
      console.log("Error in carousel-Management carousel Table Api :", error);
      req.flash("error", "Something went wrong while loading user table!!");
      return res.status(500).send({
        'draw': req.query.draw,
        'recordsTotal': 0,
        'recordsFiltered': 0,
        'data': []
      });
    }
  }

  module.carouselActionPage = async (req, res) => {
    try {
      console.log("carousel Action Page Called :", req.params);
      let { carouselId } = req.params;
      let carousel = '';
      let slug = "add";
      if (carouselId) {
        slug = "edit";
        carousel = await model.carousel.findOne({ _id: carouselId });
        if (!carousel) {
          req.flash("error", "carousel not found!!");
          return res.redirect("/admin/carouselManagement");
        }
      }

      return res.render("admin/carousel-management/carouselActionPage.html", {
        auth: req.session,
        adminData: req.session.admin,
        config: config[process.env.connectionType],
        success: req.flash("success"),
        error: req.flash("error"),
        slug: slug,
        carousel: carousel,
        alias: "carousel-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in carousel Action Page Rendering", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/carouselManagement");
    }
  }

  // add carousel
  module.addCarousel = async (req, res) => {
    try {
      console.log(`Carousel-Management Add User Api Called :`, req.body);
      const { status = 'inactive',sequence = '' } = req.body;
      if (!req.file?.filename) {
        // req.flash("error", "Carousel Image is required!!");
        req.flash("error", "Please select JPEG or PNG");
        return res.redirect("/admin/carouselManagement");
      }

      if (status == 'active' && sequence !== '') {
        await model.carousel.updateMany({"sequence" : sequence}, { $set : { sequence : ''} });
      }

      const carousel = await model.carousel.create({
        image: `/uploads/${req.file.filename}`,
        status: status,
        sequence: sequence
      })

      if (!carousel) {
        req.flash("error", "Carousel could not be added!!");
        return res.redirect("/admin/carouselManagement");
      }

      console.log("carousel Created by Admin", carousel);
      req.flash("success", "Carousel added succesfully!!");
      return res.redirect("/admin/carouselManagement");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/carouselManagement");
    }
  }

  // add carousel
  module.editCarousel = async (req, res) => {
    try {
      console.log(`Carousel-Management Edit Carousel Api Called :`, req.body, req.params,req.file);

      const { status = "incative", sequence = '' } = req.body;
      const updateQuery = {
        $set: {
          status: status,
          sequence: sequence
        }
      }
      if (req.file?.filename) {
        updateQuery['$set'].image = `/uploads/${req.file.filename}`;
      }

      if (status == 'active' && sequence !== '') {
        await model.carousel.updateMany({ "sequence": sequence }, { $set: { sequence: '' } });
      }

      const carousel = await model.carousel.updateOne({ "_id" : req.params.carouselId }, updateQuery);
      if (!carousel.modifiedCount > 0) {
        req.flash("error", "Carousel could not be edited!!");
        return res.redirect("/admin/carouselManagement");
      }

      if (req.file?.filename) {

        helper.removeFile(`public${carousel.image}`).then(() => {
         
        }).catch((err) => {
          console.error("something went wrong while removing carousel old image", err);
        });
      }

      req.flash("success", "Carousel edited succesfully!!");
      return res.redirect("/admin/carouselManagement");
    } catch (error) {
      console.log("error", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/carouselManagement");
    }
  }

  // view carousel
  module.viewCarousel = async (req, res) => {
    try {
      const carousel = await model.carousel.findOne({ _id: req.params.carouselId })
      if (!carousel) {
        req.flash("error", "carousel not found!!");
        return res.redirect("/admin/carouselManagement");
      }
      return res.render("admin/carousel-management/viewCarousel.html", {
        auth: req.session,
        adminData: req.session,
        config: config[process.env.connectionType],
        carousel: carousel,
        success: req.flash("success"),
        error: req.flash("error"),
        alias: "carousel-management",
        subalias: "",
      });

    } catch (error) {
      console.log("Error in view carousel :", error);
      req.flash("error", "Something went wrong!!");
      return res.redirect("/admin/carouselManagement");
    }
  }

  // add carousel
  module.deleteCarousel = async (req, res) => {
    try {
      console.log(`User-Management Delete User Api Called :`, req.params);

      let { carouselId } = req.params;
      if (!carouselId) {
        req.flash("error", "carousel not found!");
        return res.send("fail");
      }

      // const carousel = await model.carousel.deleteOne({ _id: carouselId });
      // if (!carousel.acknowledged) {
      //   req.flash("error", "carousel could not be edited!!");
      //   return res.send("fail");
      // }

      const carousel = await model.carousel.findOneAndDelete({ _id: carouselId });
      if (!carousel) {
        
        req.flash("error", "something went wrong!!");
        return res.send("fail");
      }

      helper.removeFile(`public${carousel.image}`).then(()=>{
      
      }).catch((err)=>{
        console.error("something went wrong while removing carousel image",err);
      });

      req.flash("success", "carousel deleted succesfully!!");
      return res.send("success");
    } catch (error) {
      console.error("Error while deleting user", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  // update carousel status
  module.toggleCarouselStatus = async (req, res) => {
    try {
      console.log(`carousel-Management Toggle carousel Status Api Called :`, req.params, req.body);
      let { carouselId } = req.params;
      if (!carouselId) {
        req.flash("error", "Required fields are missing to edit carousel!");
        return res.send("fail");
      }

      const carousel = await model.carousel.updateOne({ _id: carouselId }, { status: req.body.status });
      if (!carousel.acknowledged) { 
        return res.status("fail");
      }
      return res.send("success");
    } catch (error) {
      console.log("Error while carousel status update", error);
      req.flash("error", "Something went wrong!!");
      return res.send("fail");
    }
  }

  return module
};