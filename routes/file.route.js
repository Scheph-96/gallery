const express = require('express');
const router = express.Router();
const {createFile, readAllFiles, readFile, updateFile, deleteFile} = require('../controller/file.controller.js');

router.post('/', createFile);

router.get('/', readAllFiles);

router.get('/:id', readFile);

router.put('/:id', updateFile);

router.delete('/:id', deleteFile);

module.exports = router;