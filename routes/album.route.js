const express = require('express');
const router = express.Router();
const {createAlbum, readAllAlbum, readAlbum, updateAlbum, deleteAlbum} = require('../controller/album.controller.js');

/**
 * @swagger
 * /api/v1/sc_gallery/album:
 *   post:
 *     summary: Insert album (no interaction)
 *     x-explorer-enabled: false
 *     tags: [Albumss]
 *     responses:
 *       200:
 *         description: List of albums
 */
router.post('/', createAlbum);

/**
 * @swagger
 /api/v1/sc_gallery/album:
 *   get:
 *     summary: Get all albums
 *     tags: [Albums]
 *     responses:
 *       200:
 *         description: List of albums
 */
router.get('/', readAllAlbum);

/**
 * @swagger
 /api/v1/sc_gallery/album:
 *   get:
 *     summary: Get a specific album
 *     tags: [Albums]
 *     responses:
 *       200:
 *         description: List of albums
 */
router.get('/:id', readAlbum),

/**
 * @swagger
 /api/v1/sc_gallery/album:
 *   put:
 *     summary: Update a specific album (no interaction)
 *     tags: [Albums]
 *     responses:
 *       200:
 *         description: List of albums
 */
router.put('/:id', updateAlbum);

/**
 * @swagger
 /api/v1/sc_gallery/album:
 *   delete:
 *     summary: Delete a specific album (no interaction)
 *     tags: [Albums]
 *     responses:
 *       200:
 *         description: List of albums
 */
router.delete('/:id', deleteAlbum);


module.exports = router;