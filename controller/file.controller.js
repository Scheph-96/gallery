const formidable = require('formidable');
const { formidableFormParser, mongooseValidationErrorMessage } = require('../tools/util.tool');
const File = require('../model/file.model');

const createFile = (req, res, next) => {
    // const form = new formidable.IncomingForm({
    //     allowEmptyFiles: true,
    //     fileWriteStreamHandler: (part, options) => {
    //         console.log("THE FILE PART: ", part);
    //         console.log();
    //         console.log("THE FILE OPTIONS: ", options);
    //     }
    // });

    // form.parse(req, (err, fields, files) => {
    //     if (!files) {
    //         let album = new Album(formidableFormParser(fields));

    //         let validationError = album.validateSync();
    //         if (validationError) {
    //             let errorMessage = mongooseValidationErrorMessage(validationError);
    //             return res.status(422).json({ success: false, message: errorMessage });
    //         }

    //         // album.save()
    //         //     .then(() => {
    //         //         return res.status(200).json({ success: true, message: 'Album created successfully' });
    //         //     })
    //         //     .catch(next);
    //     }
    // });
}

const readAllFiles = (req, res, next) => { }

const readFile = (req, res, next) => { }

const updateFile = (req, res, next) => { }

const deleteFile = (req, res, next) => { }

module.exports = {
    createFile: createFile,
    readAllFiles: readAllFiles,
    readFile: readFile,
    updateFile: updateFile,
    deleteFile: deleteFile,
}