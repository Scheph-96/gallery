const formidable = require('formidable');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

/**
 * Return key-value representation of an object where 
 * each value is a list of unique value
 * {
    key: [ 'value' ],
    key: [ 'value' ],
    key: [ 'value' ],
   } 
   ==========>
   {
    key: 'value',
    key: 'value',
    key: 'value'
   }

 * @param {Object} object  
 * @returns the new object { key: value }
 */
function formidableFormParser(object) {
    let keys = Object.keys(object);
    let values = Object.values(object);

    let parsedObject = {};

    for (let i = 0; i < keys.length; i++) {
        parsedObject[keys[i]] = values[i][0];
    }

    return parsedObject;
}

/**
 * Process and return the error message returne by
 * mongoose validateSync
 * 
 * @param {Object} validationError 
 * @returns the error message within the validation error
 */
function mongooseValidationErrorMessage(validationError) {

    /**
     * modelError = ValidationError: description: Description is required
     *
     * modelError.errors = {
     *                   properties: {
     *                       validator: [Function (anonymous)],
     *                       message: 'Description is required',
     *                       type: 'required',
     *                       path: 'description',
     *                       value: undefined
     *                   },
     *                   kind: 'required',
     *                   path: 'description',
     *                   value: undefined,
     *                   reason: undefined,
     *                   [Symbol(mongoose:validatorError)]: true
     *               }
     *
     * To get the error message we have to do: modelError.errors['description'].message
     *
     * We get the keys: Object.keys(modelError.errors) = ['description']
     *
     * And: Object.keys(modelError.errors)[0] = 'description'
     *
     * Finally: modelError.errors[`${Object.keys(modelError.errors)[0]}`].message = 'Description is required'
     *
     */

    /**
     * paths will look like ['password', 'username']
     * we getting the last element because somehow
     * validateSync return the last errored fields as
     * first element of the list
     * if our model looks like:
     *
     *
     *   username: {
     *       type: String,
     *       required: true,
     *   },
     *   password: {
     *       type: String,
     *       required: true,
     *   },
     *
     * the last field will be the last element to be process
     * and it will end up as first element of the list like
     * the algorithm push to start and not to end. That's why
     * the paths in the errors list looks like ['password', 'username']
     *
     * so we want the user to check the fields from the first to the
     * last that's why we get the last elemnt of the list and get it's
     * message.
     *
     */
    let paths = Object.keys(validationError.errors);
    let validationMessage = validationError.errors[`${paths[paths.length - 1]}`].message;
    validationMessage = validationMessage.replace('Path', 'Field');
    return validationMessage;
}

/**
 * Return a file extension based on the filename
 * @param {String} filename 
 * @returns 
 */
function getFileExtension(filename) {
    let splittedString = filename.split('.');
    let extension = splittedString[splittedString.length - 1];

    return extension;
}

/**
 * 
 * @param {String} destionationFolder the subfolder in upload folder
 * @param {formidable.Files} files formidable file object (this param represent the file sent from the form)
 * @param {mongoose.Schema.Types.ObjectId} objectId the object id
 * @return promise
 */
async function writeOnDisk(destionationFolder, files, prefix, objectId) {
    return new Promise((resolve, reject) => {
        try {
            let fileExtension = getFileExtension(files[Object.keys(files)[0]][0].originalFilename);
            let filename = prefix + '_' + objectId + '.' + fileExtension;
            let filepathPublic = '/public/uploads/' + destionationFolder + '/' + filename;
            let newFullpath = path.join(path.resolve(__dirname, '..'), filepathPublic);

            let oldPath = files[Object.keys(files)[0]][0].filepath;
            let rawData = fs.readFileSync(oldPath);

            fs.writeFileSync(newFullpath, rawData);
            resolve({ filename: filename, filepath: filepathPublic });
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * 
 * @param {String} albumName the name of the album to create
 * @returns Promise
 */
function createAlbumFolder(albumName) {
    return new Promise((resolve, reject) => {
        try {
            albumName = albumName.toLocaleLowerCase();
            albumName = albumName.replace(" ", "-");
            let dir = path.join(path.resolve(__dirname, '..'), '/public/albums/' + albumName);

            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir);

                resolve(true);
            }
        } catch (error) { reject(error) }
    });
}

/**
 * Write files on the structured filesystem
 * @param {String} albumName the album into which the files will be save ()
 * @param {*} files the uploaded files
 * @returns Promise
 */
async function saveAlbumFiles(albumName, files) {
    return new Promise((resolve, reject) => {
        try {
            // const IMAGE_MIME_TYPES = [
            //     'image/jpeg',
            //     'image/png',
            //     'image/gif',
            //     'image/webp',
            //     'image/bmp',
            //     'image/tiff',
            //     'image/svg+xml',
            //     'image/x-icon',
            //     'image/heif',
            //     'image/heic',
            //     'image/avif'
            // ];

            // const VIDEO_MIME_TYPES = [
            //     'video/mp4',
            //     'video/quicktime',       // .mov
            //     'video/x-msvideo',       // .avi
            //     'video/x-matroska',      // .mkv
            //     'video/webm',
            //     'video/3gpp',
            //     'video/3gpp2',
            //     'video/ogg',
            //     'video/mpeg',
            //     'video/x-flv',
            //     'video/x-ms-wmv'
            // ];

            const MIME_TYPES = [
                'image/jpeg',
                'image/png',
                'image/gif',
                'image/webp',
                'image/bmp',
                'image/tiff',
                'image/svg+xml',
                'image/x-icon',
                'image/heif',
                'image/heic',
                'image/avif',
                'video/mp4',
                'video/quicktime',       // .mov
                'video/x-msvideo',       // .avi
                'video/x-matroska',      // .mkv
                'video/webm',
                'video/3gpp',
                'video/3gpp2',
                'video/ogg',
                'video/mpeg',
                'video/x-flv',
                'video/x-ms-wmv'
            ]

            let fileData = { filepath: "", metadata: {} };
            let filesData = []
            let filepathPublic, fileContent;

            let fileKeys = Object.keys(files), dir;

            for (const key of fileKeys) {
                for (const metadata of files[key]) {

                    if (!MIME_TYPES.includes(metadata.mimetype)) {
                        reject({ userFriendly: true, message: "Unsupported file" });
                        return;
                    }

                    albumName = albumName.toLocaleLowerCase();
                    albumName = albumName.replace(" ", "-");

                    dir = path.join(path.resolve(__dirname, '..'), '/public/albums/' + albumName);

                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir);
                    }

                    originalFilename = getUniqueFilename(dir, metadata.originalFilename);

                    filepathPublic = path.join(dir, originalFilename);
                    fileContent = fs.readFileSync(metadata.filepath);
                    fs.writeFileSync(filepathPublic, fileContent);

                    fileData.filepath = filepathPublic;
                    fileData.metadata = metadata;
                    // allPaths.push();
                    filesData.push(Object.assign({}, fileData));
                }
            }

            resolve(filesData);
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Generate a public link for a ressource
 * 
 * @param {import('express').Request} req
 * @param {String} fullpath full path in filesystem
 * @return {string} public link to the ressource
 */
function generateLink(req, fullpath) {
    const publicDir = fullpath.split('public')[1];

    return `${getDomain(req)}${publicDir}`;
}

/**
 * Retrieve the current domain
 * 
 * @param {import('express').Request} req 
 * @return {string} Full domain (e.g., http://localhost:3000)
 */
function getDomain(req) {
    return `${req.protocol}://${req.get('host')}`;
}

/**
 * Finds a unique filename in the target directory by adding a number suffix if needed.
 * @param {string} dir - The directory to check.
 * @param {string} originalName - The original filename (e.g. "image.png").
 * @returns {string} - A unique filename (e.g. "image.png", "image-1.png", etc.).
 */
function getUniqueFilename(dir, originalFilename) {
    const ext = path.extname(originalFilename);
    const base = path.basename(originalFilename, ext);
    let filename = originalFilename;
    let counter = 1;

    while (fs.existsSync(path.join(dir, filename))) {
        filename = `${base}-${counter}${ext}`;

        counter++;
    }

    return filename;
}

function formatBytes(bytes, decimals = 2) {
    if (!+bytes) return '0 Bytes'

    const k = 1024
    const dm = decimals < 0 ? 0 : decimals
    const sizes = ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB']

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

module.exports = {
    formidableFormParser: formidableFormParser,
    mongooseValidationErrorMessage: mongooseValidationErrorMessage,
    writeOnDisk: writeOnDisk,
    saveAlbumFiles: saveAlbumFiles,
    formatBytes: formatBytes,
    generateLink: generateLink,
    createAlbumFolder: createAlbumFolder,
}