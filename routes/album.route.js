const express = require('express');
const router = express.Router();
const {createAlbum, readAlbum, updateAlbum, deleteAlbum} = require('../controller/album.controller.js');


router.post('/', createAlbum);

router.get('/', readAlbum),

router.put('/:id', updateAlbum);

router.delete('/:id', deleteAlbum);


module.exports = router;