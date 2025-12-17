const formidable = require('formidable');
const fs = require('fs');
const path = require('path');
const { formidableFormParser, mongooseValidationErrorMessage, saveAlbumFiles, formatBytes, generateLink, createAlbumFolder } = require('../tools/util.tool');
const Album = require('../model/album.model');
const { Metadata } = require('../model/metadata.model');
const AlbumFile = require('../model/file.model');

const createAlbum = (req, res, next) => {
    const form = new formidable.IncomingForm({
        allowEmptyFiles: true,
    });
    form.parse(req, async (err, fields, files) => {
        let album = new Album(formidableFormParser(fields));
        album.cover = generateLink(req, path.join(path.resolve(__dirname, '..'), '/public/albums/default_cover.jpg'));

        let validationError = album.validateSync();
        if (validationError) {
            let errorMessage = mongooseValidationErrorMessage(validationError);
            return res.status(422).json({ success: false, message: errorMessage });
        }

        album.label = album.label.trim();
        let foundAlbum = await Album.findOne({ label: album.label });
        if (foundAlbum) {
            return res.status(409).json({ success: true, message: `An Album with the name '${album.label}' already exist` });
        }

        // if no file is upload with the new created album
        if (Object.keys(files).length === 0) {
            album.save()
                .then(() => {
                    createAlbumFolder(album.label)
                        .then((value) => {
                            return res.status(200).json({ success: true, message: 'Album created successfully' });
                        }).catch(next);
                })
                .catch(next);
        } else {
            saveAlbumFiles(album.label, files)
                .then(async (filesData) => {
                    let count = 0

                    for (const fileData of filesData) {
                        let metadata = new Metadata({
                            mimetype: fileData.metadata.mimetype,
                            filepath: fileData.filepath,
                        });

                        let albumFile = new AlbumFile({
                            name: fileData.metadata.originalFilename,
                            metadata: metadata._id,
                            lastModifiedDate: fileData.metadata.lastModifiedDate,
                            size: fileData.metadata.size,
                            album: album._id,
                            link: generateLink(req, metadata.filepath)
                        });

                        await Promise.all([metadata.save(), albumFile.save()]);
                        count++;
                    }

                    album.numberOfFiles = count;
                    await album.save();

                    return res.status(200).json({ success: true, message: "Album created successfully" });
                }).catch(next);
        }
    });
}

const readAllAlbum = (req, res, next) => {
    let sortField = req.query.sortBy || 'label';
    let sortOrder = req.query.order === 'asc' ? 'asc' : 'desc';

    Album.find().sort({ [sortField]: sortOrder })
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

        Album.findById(req.params.id)
            .then(async (album) => {
                if (album) {
                    const dir = path.join(path.resolve(__dirname, '..'), '/public/albums/' + album.label);

                    if (fs.existsSync(dir)) {
                        fs.rmSync(dir, { recursive: true, force: true });
                    }

                    await AlbumFile.deleteMany({ album: album._id })
                    await Album.findByIdAndDelete(album._id);

                    return res.status(200).json({ success: true, data: album, message: "album deleted" });
                }

                return res.status(404).json({ success: true, message: "no album found" });
            }).catch(next);
    });
}

module.exports = {
    createAlbum: createAlbum,
    readAllAlbum: readAllAlbum,
    readAlbum: readAlbum,
    updateAlbum: updateAlbum,
    deleteAlbum: deleteAlbum,
}