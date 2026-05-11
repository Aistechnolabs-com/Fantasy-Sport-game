const config = require("../../../config/constants.js");
const helper = require('../../../helper/helper.js');

module.exports = (services, model) => {
    const module = {};

    //users deposit managment page
    module.usersDepositManagementView = async (req, res) => {
        try {
            console.log(`Users Deposit Management View Table Api Called by ${req.session.admin.name}`);
            return res.render("admin/deposit-management/deposit-history.html", {
                auth: req.session,
                adminData: req.session.admin,
                config: config[process.env.connectionType],
                success: req.flash("success"),
                error: req.flash("error"),
                alias: "transaction-management",
                subalias: "deposit-history",
            });
        } catch (error) {
            console.error("Error in Users Deposit Management View Table Api", error);
            req.flash("error", "Something went wrong!!");
            return res.redirect("/admin/dashboard");
        }
    }

    //users deposit managment Table 
    module.usersDepositTable = async (req, res) => {
        try {
            console.log(`Users Deposit Management Table Api Called`); //JSON.stringify(req.query,null,2)
            const start = parseInt(req.query.start);
            const length = parseInt(req.query.length);
            const search = req?.query?.search?.value;
            let columns;
            if (req.query?.columns) {
                columns = req.query?.columns[req?.query?.order[0]?.column].data;
            }
            let sort_mode = -1;
            if (req.query.order && Array.isArray(req.query.order) && req.query.order.length > 0 && req.query.order[0].dir === "asc") {
                sort_mode = 1;
            }
            const pipeline = [];

            const $match = {
                "action": "Credit",
                "payment_category": "Deposit"
            };

            const countQuery = $match;

            //match
            pipeline.push({ "$match": $match });

            const $lookup = {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                as: "user"
            }

            //lookup
            pipeline.push({ "$lookup": $lookup });

            //unwind
            pipeline.push({
                "$unwind": {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            });

            //If search is applied
            if (search) {
                pipeline.push({
                    "$match": {
                        "$or": [
                            { "username": new RegExp(search) },
                            { "email": new RegExp(search, "i") },
                            { "contact_no": new RegExp(search) },
                        ]
                    }
                });
            }

            const $project = {
                _id: 1,
                username: "$user.username",
                email: "$user.email",
                contact_no: "$user.contact_no",
                withdraw_status: 1,
                amount: 1,
                status: 1,
                createdAt: 1,
                updatedAt: 1
            }

            // project
            pipeline.push({ "$project": $project });

            // sort
            pipeline.push({
                $sort: {
                    [columns]: sort_mode,
                }
            })

            //skip
            pipeline.push({ $skip: start })

            //limit
            pipeline.push({ $limit: length })

            //Get total Count
            const totalRequestCount = await model.transaction.countDocuments(countQuery);

            //Get Data
            const result = await model.transaction.aggregate(pipeline);


            return res.status(200).send({
                'draw': req.query.draw,
                'recordsTotal': totalRequestCount,
                'recordsFiltered': totalRequestCount,
                'data': result
            });

        } catch (error) {
            console.error("Error in Users Deposit Management Table Api :", error);
            return res.status(500).send({
                'draw': req.query.draw,
                'recordsTotal': 0,
                'recordsFiltered': 0,
                'data': []
            });
        }
    }


    return module
}