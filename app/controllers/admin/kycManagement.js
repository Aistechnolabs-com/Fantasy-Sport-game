const config = require("../../../config/constants.js");
const fs = require('fs');
const path = require('path');

module.exports = (services, model) => {
    const module = {};

    //kyc request managment page
    module.kycRequestManagementView = async (req, res) => {
        try {
            console.log(`KYC Request-Management View Table Api Called by ${req.session.admin.name}`);
            return res.render("admin/kyc-management/kyc-requests.html", {
                auth: req.session,
                adminData: req.session.admin,
                config: config[process.env.connectionType],
                success: req.flash("success"),
                error: req.flash("error"),
                alias: "kyc-management",
                subalias: "kyc-requests",
            });
        } catch (error) {
            console.error("Error in KYC Request-Management View Table Api", error);
            req.flash("error", "Something went wrong!!");
            return res.redirect("/admin/dashboard");
        }
    }

    //kyc request managment table
    module.kycRequestTable = async (req, res) => {
        try {
            console.log(`KYC request Table API Called`);
            
    
            const start = parseInt(req.query.start) || 0;
            const length = parseInt(req.query.length) || 10;
    
            let search = req.query["search[value]"] ? req.query["search[value]"].trim() : "";
            
    
            let columns = "createdAt"; // Default column
            if (req.query.columns && req.query.order) {
                columns = req.query.columns[req.query.order[0].column]?.data || "createdAt";
            }
    
            let sort_mode = -1;
            if (req.query.order?.[0]?.dir === "asc") {
                sort_mode = 1;
            }
    
            const pipeline = [];
    
            // Match only Pending KYC requests
            pipeline.push({
                "$match": { "kyc_status": "Pending" }
            });
    
            // Lookup user details
            pipeline.push({
                "$lookup": {
                    from: "users",
                    localField: "user_id",
                    foreignField: "_id",
                    as: "user"
                }
            });
    
            // Convert user array into an object
            pipeline.push({
                "$addFields": { "user": { "$arrayElemAt": ["$user", 0] } }
            });
    
            // If search is applied, filter results
            if (search) {
                pipeline.push({
                    "$match": {
                        "$or": [
                            { "user.username": new RegExp(search, "i") },
                            { "user.email": new RegExp(search, "i") },
                            { "document_type": new RegExp(search, "i") },
                            { "user.contact_no": new RegExp(search, "i") },
                        ]
                    }
                });
            }
    
            // Project only required fields
            pipeline.push({
                "$project": {
                    _id: 1,
                    username: "$user.username",
                    email: "$user.email",
                    contact_no: { $ifNull: ["$user.contact_no", "N/A"] },
                    kyc_status: 1,
                    document_type: 1,
                    document: 1,
                    createdAt: 1,
                    updatedAt: 1
                }
            });
    
            // Sort dynamically
            pipeline.push({
                "$sort": { [columns]: sort_mode }
            });
    
            // Pagination
            pipeline.push({ "$skip": start });
            pipeline.push({ "$limit": length });
    
            // Get total count before filtering
            const totalRequestCount = await model.kyc.countDocuments({ "kyc_status": "Pending" });
    
            // Execute aggregation
            const result = await model.kyc.aggregate(pipeline);
    
            console.log("Total Pending Requests:", totalRequestCount);
            console.log("Total Filtered Results:", result.length);
    
            return res.status(200).send({
                'draw': req.query.draw,
                'recordsTotal': totalRequestCount,
                'recordsFiltered': result.length,
                'data': result
            });
    
        } catch (error) {
            console.error("Error in KYC-Management Request Table API:", error);
            return res.status(500).send({
                'draw': req.query.draw,
                'recordsTotal': 0,
                'recordsFiltered': 0,
                'data': []
            });
        }
    };
    
    //kyc history managment page
    module.kycHistoryManagementView = async (req, res) => {
        try {
            console.log(`KYC History-Management View Table Api Called by ${req.session.admin.name}`);
            return res.render("admin/kyc-management/kyc-history.html", {
                auth: req.session,
                adminData: req.session.admin,
                config: config[process.env.connectionType],
                success: req.flash("success"),
                error: req.flash("error"),
                alias: "kyc-management",
                subalias: "kyc-history",
            });
        } catch (error) {
            console.error("Error inKYC History-Management View Table Api", error);
            req.flash("error", "Something went wrong!!");
            return res.redirect("/admin/dashboard");
        }
    }

    //kyc history managment table
    module.kycHistoryTable = async (req, res) => {
        try {
            console.log(`KYC History Table API Called`);
            
    
            const start = parseInt(req.query.start) || 0;
            const length = parseInt(req.query.length) || 10;
            let search = req?.query['search[value]'] || "";
           
            let columns = "createdAt"; // Default sorting column
    
            if (req?.query?.columns && req?.query?.order) {
                const colIndex = req.query.order[0].column;
                columns = req.query.columns[colIndex]?.data || "createdAt";
            }
    
            let sort_mode = -1;
            if (req.query.order?.[0]?.dir === "asc") {
                sort_mode = 1;
            }
    
            const pipeline = [];
    
            // Match only Approved and Rejected KYC records
            pipeline.push({
                "$match": {
                    "kyc_status": { $in: ['Approved', 'Rejected'] }
                }
            });
    
            // Lookup user details
            pipeline.push({
                "$lookup": {
                    from: "users",
                    localField: "user_id",
                    foreignField: "_id",
                    as: "user"
                }
            });
    
            // Convert user array into an object
            pipeline.push({
                "$addFields": {
                    "user": { "$arrayElemAt": ["$user", 0] }
                }
            });

            if (search && search.length > 0) {
                pipeline.push({
                    "$match": {
                        "$or": [
                            { "user.username": { $regex: search, $options: "i" } },
                            { "user.email": { $regex: search, $options: "i" } },
                            { "document_type": { $regex: search, $options: "i" } },
                            { "user.contact_no": { $regex: search, $options: "i" } },
                            { "contact_no": { $regex: search, $options: "i" } }  // Handles edge cases
                        ]
                    }
                });
            }
    
            // Project required fields
            pipeline.push({
                "$project": {
                    _id: 1,
                    username: "$user.username",
                    email: "$user.email",
                    contact_no: { $ifNull: ["$user.contact_no", "N/A"] },
                    kyc_status: 1,
                    document_type: 1,
                    document: 1,
                    createdAt: 1,
                    updatedAt: 1
                }
            });
    
            // Sort data dynamically
            pipeline.push({
                "$sort": { [columns]: sort_mode }
            });
    
            // Pagination
            pipeline.push({ "$skip": start });
            pipeline.push({ "$limit": length });
    
            // Get total count before filtering
            const totalRequestCount = await model.kyc.countDocuments({ "kyc_status": { $in: ['Approved', 'Rejected'] } });
    
            // Execute aggregation
            const result = await model.kyc.aggregate(pipeline);
    
            console.log("Total Documents:", totalRequestCount);
            console.log("Total Filtered Results:", result.length);
    
            return res.status(200).send({
                'draw': req.query.draw,
                'recordsTotal': totalRequestCount,
                'recordsFiltered': result.length,
                'data': result
            });
    
        } catch (error) {
            console.error("Error in KYC-Management History Table API:", error);
            return res.status(500).send({
                'draw': req.query.draw,
                'recordsTotal': 0,
                'recordsFiltered': 0,
                'data': []
            });
        }
    };
    
    //KYC action
    module.kycAction = async (req, res) => {
        try {
            console.log('KYC - Module KYC Action API called :', req.params);
            const { kyc_id, action } = req.params;

            if (!kyc_id || !['reject', 'approve'].includes(action)) {
                return res.status(400).send({
                    status: "error",
                    message: "Invalid Request.",
                    data: null
                })
            }

            const update = {
                $set: {}
            }

            if (action == "reject") {
                update['$set']['kyc_status'] = "Rejected";
            } else {
                update['$set']['kyc_status'] = "Approved";
            }

            update['$set']['actionBy'] = req.session.admin._id;

            const updateData = await model.kyc.findOneAndUpdate({ _id: kyc_id }, update, { new: true });

            if (!updateData) {
                return res.status(500).send({
                    status: "error",
                    message: "Could not update kyc request.",
                    data: null
                })
            }
            if (action == "approve") {
                const user = await model.user.updateOne({ _id: updateData.user_id }, { $set: { isKYC: true } }, { new: true })
            }
            return res.status(200).send({
                status: "success",
                message: `KYC request ${action} successfully.`,
                data: "ok"
            })

        } catch (error) {
            console.error('KYC - Module error in KYC Action API :', error);
            return res.status(500).send({
                status: "error",
                message: "something went wrong.",
                data: null
            })
        }
    }

    //KYC view Document
    module.viewUserDocument = async (req, res) => {
        try {
            console.log('KYC - Module view kyc document API called :', req.params);
            const { kyc_id } = req.params;
            const imagesDir = path.join(__dirname, '../../../public/uploads/frontuser');
            if (!kyc_id) {
                return res.status(400).send({
                    status: "error",
                    message: "Invalid Request.",
                    data: null
                })
            }

            const docData = await model.kyc.findOne({ _id: kyc_id }).select('document');

            if (!docData) {
                return res.status(500).send({
                    status: "error",
                    message: "Could not update kyc request.",
                    data: null
                })
            }

            // const imageName = 'IMG-1709038045613.jpeg';
            const imageName = docData.document;
            const imagePath = path.join(imagesDir, imageName);
            

            fs.readFile(imagePath, (err, data) => {
                if (err) {
                    console.error(err);
                    res.status(404).send('Document not found');
                    return;
                }

                // Set appropriate content type based on image format
                const contentType = getContentType(imagePath); // Function to determine content type

                res.setHeader('Content-Type', contentType);
                return res.send(data);
            });


            // Function to determine content type based on file extension
            function getContentType(filePath) {
                const extname = path.extname(filePath).toLowerCase();
                const contentTypes = {
                    '.jpg': 'image/jpeg',
                    '.jpeg': 'image/jpeg',
                    '.png': 'image/png'
                };
                return contentTypes[extname] || 'application/octet-stream';
            }
            
            // return res.status(200).send({
            //   status: "success",
            //   message: `KYC request ${action} successfully.`,
            //   data: "ok"
            // })

        } catch (error) {
            console.error('KYC - Module error in view kyc document API :', error);
            return res.status(500).send("something went wrong.")
        }
    }

    return module
};