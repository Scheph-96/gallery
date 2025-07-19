const formidable = require('formidable');
const { formidableFormParser, mongooseValidationErrorMessage, saveAlbumFiles, formatBytes } = require('../tools/util.tool');
const Album = require('../model/album.model');
const { Metadata } = require('../model/metadata.model');
const AlbumFile = require('../model/file.model');

const createAlbum = (req, res, next) => {
    const form = new formidable.IncomingForm({
        allowEmptyFiles: true,
    });
    form.parse(req, async (err, fields, files) => {
        let album = new Album(formidableFormParser(fields));

        let validationError = album.validateSync();
        if (validationError) {
            let errorMessage = mongooseValidationErrorMessage(validationError);
            return res.status(422).json({ success: false, message: errorMessage });
        }

        let foundAlbum = await Album.findOne({ label: album.label });
        if (foundAlbum) {
            return res.status(409).json({ success: true, message: `An Album with the name '${album.label}' already exist` });
        }

        if (Object.keys(files).length === 0) {
            album.save()
                .then(() => {
                    return res.status(200).json({ success: true, message: 'Album created successfully' });
                })
                .catch(next);
        } else {
            saveAlbumFiles(album.label, files)
                .then(async (filesData) => {

                    for (const fileData of filesData) {
                        let metadata = new Metadata({
                            mimetype: fileData.metadata.mimetype,
                            lastModifiedDate: fileData.metadata.lastModifiedDate,
                            filepath: fileData.filepath,
                            size: formatBytes(fileData.metadata.size)
                        });

                        let albumFile = new AlbumFile({
                            name: fileData.metadata.originalFilename,
                            metadata: metadata._id,
                            album: album._id
                        });

                        Promise.all([metadata.save(), albumFile.save(), album.save()])
                            .then((results) => {

                            }).catch(next);

                    }

                    return res.status(200).json({ success: true, message: "Album created successfully" });
                }).catch(next);
        }
    });
}

const readAllAlbum = (req, res, next) => {
    Album.find()
        .then((albums) => {
            if (albums?.length) {
                return res.status(200).json({ success: true, data: albums });
            }

            return res.status(404).json({ success: false, message: "no album found" });
        })
        .catch(next);
}

const readAlbum = (req, res, next) => {
    Album.findById(req.params.id)
        .then((album) => {
            if (album) {
                return res.status(200).json({ success: true, data: album });
            }

            return res.status(404).json({ success: false, message: "no album found" });
        }).catch(next);
}

const updateAlbum = (req, res, next) => {
    const form = new formidable.IncomingForm({ allowEmptyFiles: true });
    form.parse(req, (err, fields, files) => {
        if (err) {
            next(err);
        }

        Album.findByIdAndUpdate(req.params.id, formidableFormParser(fields), { new: true })
            .then((album) => {
                if (album) {
                    return res.status(200).json({ success: true, data: album, message: "album updated" });
                }

                return res.status(404).json({ success: true, message: "no album found" });
            })
            .catch(next)
    });
}

const deleteAlbum = (req, res, next) => { 
    const form = new formidable.IncomingForm({ allowEmptyFiles: true });
    form.parse(req, (err, fields, files) => {
        if (err) {
            next(err);
        }

        Album.findByIdAndDelete(req.params.id, formidableFormParser(fields), { new: true })
            .then((album) => {
                if (album) {
                    return res.status(200).json({ success: true, data: album, message: "album deleted" });
                }

                return res.status(404).json({ success: true, message: "no album found" });
            })
            .catch(next)
    });
}

module.exports = {
    createAlbum: createAlbum,
    readAllAlbum: readAllAlbum,
    readAlbum: readAlbum,
    updateAlbum: updateAlbum,
    deleteAlbum: deleteAlbum,
}