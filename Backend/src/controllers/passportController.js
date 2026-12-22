
import PassportModel from "../models/passportModel.js";
import fs from "fs";
import path from "path";

export const uploadPassport = async (req, res) => {
    try {
        const { title, type } = req.body;

        if (!title || !type || !req.file) {
            return res.status(400).json({
                message: "Please provide title, type, and file"
            });
        }

        const passport = await PassportModel.create({
            user: req.user._id,
            title,
            type,
            fileName: req.file.filename,
            originalName: req.file.originalname,
            filePath: req.file.path,
            mimeType: req.file.mimetype,
            fileSize: req.file.size
        });

        return res.status(201).json({
            message: "Document uploaded successfully",
            passport
        });

    } catch (error) {
        if (req.file) {
            fs.unlink(req.file.path, () => { });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

export const getMyPassports = async (req, res) => {
    try {
        const passports = await PassportModel.find({
            user: req.user._id
        }).select("-filePath");

        return res.status(200).json({
            count: passports.length,
            passports
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const downloadPassport = async (req, res) => {
    try {
        const passport = await PassportModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!passport) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        if (!fs.existsSync(passport.filePath)) {
            return res.status(404).json({
                message: "Document file not found"
            });
        }

        const downloadName = path.basename(
            passport.originalName || passport.fileName
        );

        return res.download(passport.filePath, downloadName);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

export const deletePassport = async (req, res) => {
    try {
        const passport = await PassportModel.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!passport) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        if (fs.existsSync(passport.filePath)) {
            fs.unlinkSync(passport.filePath);
        }

        await passport.deleteOne();

        return res.status(200).json({
            message: "Document deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
