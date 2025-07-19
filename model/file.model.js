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
        ref: 'Album'
    },
    dateCreated: {
        type: Date,
        default: Date.now
    },
    link: {
        type: String
    }
});


module.exports = mongoose.model('AlbumFile', fileSchema, 'file');