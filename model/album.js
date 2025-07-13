const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true
    },
    cover: {
        type: String,
        default: ""
    },
    filesNumber: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('Album', albumSchema, 'album');