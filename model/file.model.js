const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    metadata: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Metadata'
    },
    album: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Album',
        required: true
    },
    dateCreated: {
        type: Date,
        default: Date.now
    },
    lastModifiedDate: {
        type: Date,
        required: true
    },
        size: {
            type: Number,
            required: true
        },
    link: {
        type: String
    }
});


module.exports = mongoose.model('AlbumFile', fileSchema, 'file');