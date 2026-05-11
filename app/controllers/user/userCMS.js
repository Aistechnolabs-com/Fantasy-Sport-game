module.exports = (services, model) => {
  const module = {};
  
  module.termsOfServices = async (req,res) => {
    try {
      console.log("Terms of services called");
      const tcData = await model.cms.findOne({title : "Terms of services"});
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData.content
      })
    } catch (error) {
      console.error("error while fetching Terms of services data",error);
      return res.status(500).send({
        status : "error",
        message : "something went wrong!",
        data : null
      })
    }
  }

  module.privacyPolicy = async (req, res) => {
    try {
      console.log("Privacy policy called");
      const tcData = await model.cms.findOne({ title: "Privacy Policy" });
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData.content
      })
    } catch (error) {
      console.error("error while fetching Privacy policy data", error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong!",
        data: null
      })
    }
  }

  module.aboutUs = async (req, res) => {
    try {
      console.log("About us called");
      const tcData = await model.cms.findOne({ title: "About Us" });
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData.content
      })
    } catch (error) {
      console.error("error while fetching about us data", error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong!",
        data: null
      })
    }
  }


  module.howToPlay = async (req, res) => {
    try {
      console.log("How to play called");
      const tcData = await model.cms.findOne({ title: "How to play" });
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData.content
      })
    } catch (error) {
      console.error("error while fetching how to play data", error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong!",
        data: null
      })
    }
  }

  module.faq = async (req, res) => {
    try {
      console.log("FAQ called");
      const tcData = await model.faq.find({ status : "active" }).select({question : 1, answer : 1});
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData
      })
    } catch (error) {
      console.error("error while fetching FAQ", error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong!",
        data: null
      })
    }
  }

  module.fantasyPoints = async (req, res) => {
    try {
      console.log("fantasyPoints system api called");
      const tcData = await model.fantasyPoints.find();
      if (!tcData) {
        return res.status(400).send({
          status: "error",
          message: "Data not found!",
          data: null
        })
      }
      return res.status(200).send({
        status: "success",
        message: "Data found!",
        data: tcData
      })
    } catch (error) {
      console.error("error while fetching fantasyPoints", error);
      return res.status(500).send({
        status: "error",
        message: "something went wrong!",
        data: null
      })
    }
  }


  return module
};