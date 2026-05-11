const nodemailer = require("nodemailer");
const mongoose = require('mongoose');
const fs = require('fs');
module.exports = {

    toObjId: function (id) {
        return mongoose.Types.ObjectId.createFromHexString(id);
    },

    randomString: function (length) {
        const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let result = '';
        for (let i = length; i > 0; --i) result += chars[Math.floor(Math.random() * chars.length)];
        return result;
    },

    generateCode: async function () {
        try {
            let count = 0;
            let code = '';
            let i = 0;
            do {
                if (i > 5) {
                    code = null;
                    break;
                }
                code = this.randomString(6);
                count = await mongoose.model('refercode').countDocuments({ code: code });
                console.log(count);
                i++;
            } while (count > 0);

            return code;
        } catch (error) {
            console.error("error while generating referral code", error)
        }
    },

    enc: function (pswd, id) {
        var temp = '';
        if (pswd) {

            var dt = new Date();

            var k = 0;
            for (let i = 0; i < 3; i++) {
                temp += pswd.substr(k, 8) + id.substr(k, 8);
                k += 8;
            }
            temp += pswd.substr(k, 8);
            temp += dt.getTime();
            temp = temp.toUpperCase();
        }

        return temp;
    },

    sendMail: async function (data) {
        try {
            console.log("sendMail smtp_user:", process.env.smtp_user);
            const transporter = nodemailer.createTransport({
                host: process.env.smtp_host,
                port: process.env.smtp_port, // Try 587 if 465 fails
                secure: false, // false for port 587, true for 465
                auth: {
                    user: process.env.smtp_user,
                    pass: process.env.smtp_pass
                },
                tls: {
                    rejectUnauthorized: false,
                },
            });
            if (Array.isArray(data)) {
                data.forEach(async obj => {
                    transporter.sendMail({
                        from: (obj.from) ? obj.from : process.env.smtp_user,
                        to: obj.to_email,
                        subject: obj.subject,
                        html: obj.message
                    }, err => {
                        if (err) {
                            console.log("Error while sending mail.", err);
                        }
                    });
                })

            } else {
                let info = await transporter.sendMail({
                    from: (data.from) ? data.from : process.env.smtp_user,
                    to: data.to_email,
                    subject: data.subject,
                    html: data.message
                });
                console.log('info', info)
            }
            return true;
        } catch (error) {
            console.log("Email send error: ", error)
            return false;
        }
    },

    dec: function (txt) {
        var obj = null;
        if (txt && txt.length > 66) {
            var id = '';
            var pswd = '';
            var time = '';

            txt = txt.toLowerCase();
            var k = 0;
            var check = 0;
            for (let i = 0; i < 7; i++) {
                if (check == 1) {
                    id += txt.substr(k, 8);
                    check = 0;
                } else {
                    pswd += txt.substr(k, 10);
                    check = 1;
                }
                k += 8;
            }
            time += txt.substr(k);

            obj = {
                id: id,
                pswd: pswd,
                time: time
            };
        }

        return obj;
    },
    getTimeDiff: function (start, end, type) {
        var diff = end - start;

        if (type == 'day') {
            diff = Math.floor(diff / 1000 / 60 / 60 / 24);
        } else if (type == 'hour') {
            diff = Math.floor(diff / 1000 / 60 / 60);
        } else if (type == 'minute') {
            diff = Math.floor(diff / 1000 / 60);
        } else {
            diff = Math.floor(diff / 1000);
        }
        return diff;
    },
    randomNumber: function (length) {
        var chars = '0123456789';
        var result = '';
        for (var i = length; i > 0; --i) result += chars[Math.floor(Math.random() * chars.length)];
        return result;
    },
    dateConvertor: function (dateString) {

        // Split the date string into day, month, and year
        const dateParts = dateString.split("/");
        if (dateParts.length !== 3) {
            return "Invalid Date"
        }
        const day = parseInt(dateParts[0]);
        const month = parseInt(dateParts[1]) - 1; // Month is zero-based in JavaScript
        const year = parseInt(dateParts[2]);

        // Create a JavaScript Date object
        const date = new Date(Date.UTC(year, month, day, 0, 0, 0));

        // Check if the date is valid
        if (!isNaN(date.getTime())) {
            // Date is valid, you can use it in your DataTable search
            return date;
        } else {
            // Invalid date
            return "Invalid Date"
        }
    },
    convertAmount: async function (fromAmount, rate) {
        console.log("conversion", fromAmount, rate);
        if (rate > 1) {
            return parseFloat(fromAmount / rate).toFixed(2)
        } else {
            return parseFloat(fromAmount * rate).toFixed(2);
        }

    },

    removeFile: async function (filePath) {
        try {
            fs.unlinkSync(filePath)
            return true;
        } catch (error) {
            console.error("Error caught while deleting file from server", error.message);
            throw new Error(`${error.message}`)
        }
    },
    generateTransactionID: async function (filePath) {
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let id = "";
        for (let i = 0; i < 13; i++) {
            id += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        return id;

    }
}