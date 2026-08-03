import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const register = async (req, res) => {
    try {
        // Gunakan {} jika req.body undefined
        const { name, email, no_telp, password } = req.body ?? {};

        // Validasi field wajib
        if (!name || !email || !no_telp || !password) {
            return res.status(400).json({
                message: "Nama, email, nomor telepon, dan password wajib diisi"
            });
        }

        // Bersihkan input
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = no_telp.trim();

        // Validasi input kosong setelah trim
        if (
            !cleanName ||
            !cleanEmail ||
            !cleanPhone ||
            !password.trim()
        ) {
            return res.status(400).json({
                message: "Nama, email, nomor telepon, dan password tidak boleh kosong"
            });
        }

        // Validasi format email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).json({
                message: "Format email tidak valid"
            });
        }

        // Validasi password
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password minimal 8 karakter"
            });
        }

        // Validasi nomor telepon
        const phoneRegex = /^[0-9]{10,15}$/;

        if (!phoneRegex.test(cleanPhone)) {
            return res.status(400).json({
                message: "Nomor telepon harus terdiri dari 10-15 angka"
            });
        }

        // Cek email dan nomor telepon
        const [emailCheck, phoneCheck] = await Promise.all([
            prisma.user.findUnique({
                where: {
                    email: cleanEmail
                }
            }),

            prisma.user.findUnique({
                where: {
                    no_telp: cleanPhone
                }
            })
        ]);

        // Cek email sudah digunakan
        if (emailCheck) {
            return res.status(409).json({
                message: "Email sudah digunakan"
            });
        }

        // Cek nomor telepon sudah digunakan
        if (phoneCheck) {
            return res.status(409).json({
                message: "Nomor telepon sudah digunakan"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Register melalui endpoint ini selalu menjadi user
        const user = await prisma.user.create({
            data: {
                name: cleanName,
                email: cleanEmail,
                no_telp: cleanPhone,
                password: hashedPassword,
                role: "user"
            },

            select: {
                id: true,
                name: true,
                email: true,
                no_telp: true,
                role: true,
                createdAt: true
            }
        });

        return res.status(201).json({
            message: "User berhasil dibuat",
            data: user
        });

    } catch (error) {
        console.error("Register error:", error);

        // Jika terjadi duplicate unique field
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email atau nomor telepon sudah digunakan"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi"
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email
            }
        });

        if (!user) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        return res.status(200).json({
            message: "Login berhasil",
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export { login, register };