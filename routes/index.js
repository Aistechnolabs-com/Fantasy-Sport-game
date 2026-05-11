const multer = require('multer');
const path = require('path');
const fs = require('fs')
// Define a storage engine for multer
const storage = multer.diskStorage({
	destination: (req, file, callback) => {
		if (req.session && req.session?.admin) {
			callback(null, path.join(__dirname, '../public/uploads/')); // Specify the directory where uploaded files will be stored
		} else {
			callback(null, path.join(__dirname, '../public/uploads/frontuser/')); // Specify the directory where uploaded files will be stored
		}
	},
	filename: (req, file, callback) => {
	  if (req.useId) {
			const userId = req.useId.toString()
			const fileExtension = file.originalname.split('.').pop().toLowerCase();
			let filename = `profile-${userId}.${fileExtension}`
			callback(null, filename);
		}else{
			const fileExtension = file.originalname.split('.').pop().toLowerCase();
			let filename = `IMG-${Date.now()}.${fileExtension}`;
			callback(null, filename);
		}
		// Rename the uploaded file (you can customize this)
		const userId = req.userId
		const fileExtension = file.originalname.split('.').pop().toLowerCase();
		let filename = `profile-${userId}.${fileExtension}`
		callback(null, filename);
	},
});

// Create a multer instance with the defined storage engine
const upload = multer({
	storage: storage,
	limits: { fileSize: 15 * 1024 * 1024 }, //15 MB limit
	fileFilter: (req, file, callback) => {
		const userId = req.userId
		const fileExtension = file.originalname.split('.').pop().toLowerCase();
		// let filename = `profile-${userId}.${fileExtension}`
		// let files = fs.readdirSync(path.join(__dirname, '../public/uploads/frontuser/'));
		// if(files.includes(filename)){
		//   fs.unlinkSync(path.join(__dirname, `../public/uploads/frontuser/${filename}`));
		// }
		const allowedExtensions = ['jpg', 'jpeg', 'png'];
		if (allowedExtensions.includes(fileExtension.toLowerCase())) {
			// Allow the upload
			callback(null, true);
		} else {
			// Reject the upload
			callback(null, false);
			// callback(new Error('Invalid file type. Only JPG, JPEG, PNG and PDF files are allowed.'));
		}
	},
});

module.exports = function (app, model, controllers) {
	require('./admin.routes.js')(app, model, controllers.admin, upload);
	require('./user.routes.js')(app, model, controllers.user, upload);
}	