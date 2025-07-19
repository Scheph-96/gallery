const express = require('express');
const router = express.Router();
const {createFile, readAllFiles, readFile, readByAlbum, updateFile, deleteFile} = require('../controller/file.controller.js');

router.post('/', createFile);

router.get('/', readAllFiles);

router.get('/:id', readFile);

router.get('/album/:id', readByAlbum);

router.put('/:id', updateFile);

router.delete('/:id', deleteFile);

module.exports = router;