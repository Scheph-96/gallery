const formidable = require('formidable');
const fs = require('fs');
const path = require('path');
const { formidableFormParser, mongooseValidationErrorMessage, saveAlbumFiles, formatBytes, generateLink } = require('../tools/util.tool');
const File = require('../model/file.model');
const Album = require('../model/album.model');
const { Metadata } = require('../model/metadata.model');

const createFile = (req, res, next) => {
    const form = new formidable.IncomingForm({
        allowEmptyFiles: true
    });

    form.parse(req, async (err, fields, files) => {
        if (!files) {
            return res.status(422).json({ success: false, message: "Please upload a file" });
        }

        /**
         * DATA VISUALIZATION FOR FILE CREATION
         * 
         * {
         *   "album": albumId,
         *   "files": FileUpload
         * }
        */

        fields = formidableFormParser(fields);

        let album = await Album.findById(fields.album);
        if (!album) {
            return res.status(404).json({ success: false, message: "Album not found" });
        }

        saveAlbumFiles(album.label, files)
            .then(async (filesData) => {

                for (const fileData of filesData) {
                    let metadata = new Metadata({
                        mimetype: fileData.metadata.mimetype,
                        filepath: fileData.filepath,
                    });

                    let albumFile = new File({
                        name: fileData.metadata.originalFilename,
                        metadata: metadata._id,
                        album: album._id,
                        lastModifiedDate: fileData.metadata.lastModifiedDate,
                        size: fileData.metadata.size,
                        link: generateLink(req, metadata.filepath)
                    });

                    await Promise.all([metadata.save(), albumFile.save()])
                }

                return res.status(200).json({ success: true, message: "Files upload successfully" });
            }).catch(next);
    });
}

const readAllFiles = (req, res, next) => {
    let sortField = req.query.sortBy || 'name';
    let sortOrder = req.query.order === 'asc' ? 'asc' : 'desc';

    File.find().populate('metadata').populate('album').sort({[sortField]: sortOrder})
        .then((files) => {
            if (files?.length) {
                return res.status(200).json({ success: true, data: files });
            }

            return res.status(404).json({ success: false, message: "no file found" });
        }).catch(next);
}

const readFile = (req, res, next) => {
    File.findById(req.params.id)
        .then((file) => {
            if (file) {
                return res.status(200).json({ success: true, data: file });
            }

            return res.status(404).json({ success: false, message: "no file found" });
        }).catch(next);
}

const readByAlbum = (req, res, next) => {
    let sortField = req.query.sortBy || 'name';
    let sortOrder = req.query.order === 'asc' ? 'asc' : 'desc';

    File.find({album: req.params.id}).populate('metadata').populate('album').sort({[sortField]: sortOrder})
        .then((files) => {
            if (files) {
                return res.status(200).json({ success: true, data: files });
            }

            return res.status(404).json({ success: false, message: "no files found" });
        }).catch(next);
}

const updateFile = (req, res, next) => {
    const form = new formidable.IncomingForm({ allowEmptyFiles: true });
    form.parse(req, (err, fields, files) => {
        if (err) {
            next(err);
        }

        File.findByIdAndUpdate(req.parans.id, formidableFormParser(fields))
            .then((file) => {
                if (file) {
                    return res.status(200).json({ success: true, data: file, message: "file updated" });
                }

                return res.status(404).json({ success: true, message: "no file found" });
            }).catch(next);
    });
}

const deleteFile = (req, res, next) => {
    const form = new formidable.IncomingForm({ allowEmptyFiles: true });
    form.parse(req, (err, fields, files) => {
        if (err) {
            next(err);
        }

        File.findById(req.params.id)
            .then(async (file) => {
                if (file) {
                    let album = Album.findById(file.album);
                    const filepath = path.join(path.resolve(__dirname, '..'), '/public/album/' + album.label + '/' + file.name);

                    if (fs.existsSync(filepath)) {
                        fs.rmSync(filepath);
                    }

                    await File.findByIdAndDelete(file._id);
                    return res.status(200).json({ success: true, data: album, message: "file deleted" });
                }

                return res.status(404).json({ success: true, message: "no file found" });
            }).catch(next);
    })
}

module.exports = {
    createFile: createFile,
    readAllFiles: readAllFiles,
    readFile: readFile,
    readByAlbum: readByAlbum,
    updateFile: updateFile,
    deleteFile: deleteFile,
}