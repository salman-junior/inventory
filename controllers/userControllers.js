import prisma from "../config/prisma.js"
import bcrypt from "bcrypt"

const getAllUser = async (req, res) => {
    try {
        //Kalau data seper ini maka akan mengembalikan semua termasuk password;
        // const data = await prisma.user.findMany();

        const data = await prisma.user.findMany({
            select : {
                id: true,
                name: true,
                email: true,
                no_telp: true

            }
        })
        return res.status(200).json({
            message: "data berhasil diambil",
            data: data
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Server Eror"
        })
    }
}

const editUser = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validasi ID
        if (isNaN(id)) {
            return res.status(400).json({
                message: "ID tidak valid"
            });
        }

        // Cek user berdasarkan ID
        const checkUser = await prisma.user.findUnique({
            where: {
                id
            }
        });

        if (!checkUser) {
            return res.status(404).json({
                message: "User tidak ditemukan"
            });
        }

        const { name, email, no_telp } = req.body || {};

        const dataUpdate = {};

        // Update nama
        if (name !== undefined) {
            const namaUser = name.trim();

            if (!namaUser) {
                return res.status(400).json({
                    message: "Nama tidak boleh kosong"
                });
            }

            dataUpdate.name = namaUser;
        }


        // Update email
        if (email !== undefined) {
            const emailUser = email.trim().toLowerCase();

            if (!emailUser) {
                return res.status(400).json({
                    message: "Email tidak boleh kosong"
                });
            }

            const checkEmail = await prisma.user.findUnique({
                where: {
                    email: emailUser
                }
            });

            // Jika email sudah digunakan user lain
            if (checkEmail && checkEmail.id !== id) {
                return res.status(400).json({
                    message: "Email sudah digunakan"
                });
            }

            dataUpdate.email = emailUser;
        }


        // Update nomor telepon
        if (no_telp !== undefined) {
            const nomorTelepon = no_telp.trim();

            if (!nomorTelepon) {
                return res.status(400).json({
                    message: "Nomor telepon tidak boleh kosong"
                });
            }

            dataUpdate.no_telp = nomorTelepon;
        }


        // Cek apakah ada data yang diubah
        if (Object.keys(dataUpdate).length === 0) {
            return res.status(400).json({
                message: "Tidak ada data yang diperbarui"
            });
        }


        // Update database
        const updatedUser = await prisma.user.update({
            where: {
                id
            },
            data: dataUpdate
        });


        // Sembunyikan password jika ada
        const { password, ...userWithoutPassword } = updatedUser;


        return res.status(200).json({
            message: "Data user berhasil diperbarui",
            data: userWithoutPassword
        });


    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const deleteUser = async (req,res) => {
    const id = Number(req.params.id);
    // console.log(id);

    const checkId = await prisma.user.findUnique({
        where : {
            id: id
        }
    })

    if(!checkId) {
        return res.status(400).json({
            message: "user Tidak ditemukan"
        })
    }
    const deleted = await prisma.user.delete({
        where: {
            id: id
        }
    });
    return res.status(200).json({
        message: "user Behasil dihapus",
    })

}

const getUserById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        
        const user= await prisma.user.findUnique({
            where : {
                id 
            },
            select : {
                name    : true,
                email   : true,
                no_telp : true,
                role    :true,
                updatedAt: true
            }
        })
        if(!user){
            return res.status(404).json({
                message: "user Tidak ditemukan"
            });
        }
        return res.status(201).json({
            message: "User Ditemukan",
            data    : user
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "internal server eror"
        })
    }
}

export  {getAllUser, editUser, deleteUser, getUserById};