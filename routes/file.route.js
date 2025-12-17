const express = require('express');
const router = express.Router();
const {createFile, readAllFiles, readFile, readByAlbum, updateFile, deleteFile} = require('../controller/file.controller.js');

/**
 * @swagger
 * /api/v1/sc_gallery/file:
 *   post:
 *     summary: Insert album (no interaction)
 *     x-explorer-enabled: false
 *     tags: [Files]
 *     responses:
 *       200:
 *         description: List of files
 */
router.post('/', createFile);

/**
 * @swagger
 /api/v1/sc_gallery/file:
 *   get:
 *     summary: Get all files
 *     tags: [Files]
 *     responses:
 *       200:
 *         description: List of files
 */
router.get('/', readAllFiles);

/**
 * @swagger
 /api/v1/sc_gallery/file:
 *   get:
 *     summary: Get a specific file
 *     tags: [Files]
 *     responses:
 *       200:
 *         description: List of files
 */
router.get('/:id', readFile);

router.get('/album/:id', readByAlbum);

/**
 * @swagger
 /api/v1/sc_gallery/file:
 *   put:
 *     summary: Update a specific file (no interaction)
 *     tags: [Files]
 *     responses:
 *       200:
 *         description: List of files
 */
router.put('/:id', updateFile);

/**
 * @swagger
 /api/v1/sc_gallery/file:
 *   delete:
 *     summary: Delete a specific file (no interaction)
 *     tags: [Files]
 *     responses:
 *       200:
 *         description: List of files
 */
router.delete('/:id', deleteFile);

module.exports = router;