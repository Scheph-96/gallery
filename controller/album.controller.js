const formidable = require('formidable');
const fs = require('fs');
const { formidableFormParser, mongooseValidationErrorMessage, saveAlbumFiles } = require('../tools/util.tool');
const Album = require('../model/album.model');

const createAlbum = (req, res, next) => {
    const form = new formidable.IncomingForm({
        allowEmptyFiles: true,
    });
    form.parse(req, async (err, fields, files) => {
        console.log("THE FILES: ", files);
        let album = new Album(formidableFormParser(fields));

        let validationError = album.validateSync();
        if (validationError) {
            let errorMessage = mongooseValidationErrorMessage(validationError);
            return res.status(422).json({ success: false, message: errorMessage });
        }

        let foundAlbum = await Album.findOne({ label: album.label });
        console.log("THE FOUND ALBUM: ", foundAlbum);
        
        if (foundAlbum) {
            return res.status(409).json({ success: true, message: `An Album with the name '${album.label}' already exist` });
        }

        if (!files) {
            album.save()
                .then(() => {
                    return res.status(200).json({ success: true, message: 'Album created successfully' });
                })
                .catch(next);
        } else {
            saveAlbumFiles(album.label, files)
            .then(({filespath, metadatas}) => {
                console.log("THE FILES PATH: ", filespath);
                console.log("THE META DATAS: ", metadatas);
                
            }).catch(next);
        }
    });
}

const readAlbum = (req, res, next) => { }

const updateAlbum = (req, res, next) => { }

const deleteAlbum = (req, res, next) => { }

module.exports = {
    createAlbum: createAlbum,
    readAlbum: readAlbum,
    updateAlbum: updateAlbum,
    deleteAlbum: deleteAlbum,
}