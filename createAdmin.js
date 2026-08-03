import bcrypt from "bcrypt";
import prisma from "./config/prisma.js";

const createAdmin = async () => {
    try {
        const hashedPassword = await bcrypt.hash("salman123", 10);

        const admin = await prisma.user.create({
            data: {
                name: "Jose Mourinho",
                email: "jose123@gmail.com",
                no_telp: "081234522890",
                password: hashedPassword,
                role: "admin"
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

        console.log("Admin berhasil dibuat:");
        console.log(admin);

    } catch (error) {
        console.error("Gagal membuat admin:", error);
    } finally {
        await prisma.$disconnect();
    }
};

createAdmin();