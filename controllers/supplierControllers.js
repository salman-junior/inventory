import prisma from "../config/prisma.js";

const createSupplier = async (req, res) => {
    try {
        const {nama, email,  alamat, no_telp} = req.body;
        if(!nama || !alamat || !no_telp ||  !email){
            return res.status(404).json({
                messsage: "Form Wajib diisi Semua"
            })
        }
        const checkNo_Telp = await prisma.supplier.findUnique({
            where : {
                no_telp
            }
        });
        if(checkNo_Telp){
            return res.json({
                messsage: "Supplier Sudah Ada"
            })
        }
        const checkEmail = await prisma.supplier.findUnique({
            where: {
                email
            }
        });
        if(checkEmail){
            return res.json({
                messsage: "Supplier Sudah Ada"
            })
        }
        const supplier = await prisma.supplier.create({
            data : {
                nama,
                email,
                alamat,
                no_telp
            }
        })
        return res.status(200).json({
            messsage: "Suppplier Berhasil Dibuat",
            data: {
                nama,
                email,
                no_telp,
                alamat
            }
        })   
    } catch (error) {
        return res.status(404).json({
            message: "server Eror"
        })
    }
}
const getAllSupplier = async (req, res) => {
    const supplier = await prisma.supplier.findMany({
        select: {
            id: true,
            nama: true,
            email: true,
            no_telp: true,
            alamat: true,
            updatedAt: true
        }
    })
    return res.status(200).json({
        message: "Data Supplier",
        data: supplier
    })
}
const editSupplierById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validasi ID
        if (Number.isNaN(id)) {
            return res.status(400).json({
                message: "ID tidak valid"
            });
        }

        // Cek apakah supplier ada
        const existingSupplier = await prisma.supplier.findUnique({
            where: {
                id
            }
        });

        if (!existingSupplier) {
            return res.status(404).json({
                message: `Supplier dengan ID ${id} tidak ditemukan`
            });
        }

        // Ambil data dari body
        const { nama, email, alamat, no_telp } = req.body;

        // Pastikan minimal ada satu field yang ingin diubah
        if (
            nama === undefined &&
            email === undefined &&
            alamat === undefined &&
            no_telp === undefined
        ) {
            return res.status(400).json({
                message: "Tidak ada data yang ingin diubah"
            });
        }

        // Siapkan data yang akan di-update
        const dataUpdate = {};

        if (nama !== undefined) {
            dataUpdate.nama = nama;
        }

        if (email !== undefined) {
            dataUpdate.email = email;
        }

        if (alamat !== undefined) {
            dataUpdate.alamat = alamat;
        }

        if (no_telp !== undefined) {
            dataUpdate.no_telp = no_telp;
        }

        // Cek email sudah digunakan supplier lain
        if (email !== undefined && email !== existingSupplier.email) {
            const checkEmail = await prisma.supplier.findUnique({
                where: {
                    email
                }
            });

            if (checkEmail) {
                return res.status(409).json({
                    message: "Email sudah digunakan supplier lain"
                });
            }
        }

        // Cek nomor telepon sudah digunakan supplier lain
        if (no_telp !== undefined && no_telp !== existingSupplier.no_telp) {
            const checkNoTelp = await prisma.supplier.findUnique({
                where: {
                    no_telp
                }
            });

            if (checkNoTelp) {
                return res.status(409).json({
                    message: "Nomor telepon sudah digunakan supplier lain"
                });
            }
        }

        // Update supplier
        const supplier = await prisma.supplier.update({
            where: {
                id
            },
            data: dataUpdate
        });

        return res.status(200).json({
            message: "Supplier berhasil diperbarui",
            data: supplier
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Terjadi kesalahan pada server"
        });
    }
};
const deleteSupplierById = async (req, res) => {
    const id = Number(req.params.id);
    if(isNaN(id)){
        return res.status(404).json({
            message: "Id Tidak valid"
        })
    };
    const supplier = await prisma.supplier.findUnique({
        where: {
            id
        }
    });
    if(!supplier){
        return res.status(404).json({
            message: "Id Tidak ditemukan"
        })
    }
    const deleted = await prisma.supplier.delete({
        where: {
            id
        }
    })
    return res.status(200).json({
        message: "supplier berhasil dihapus"
    });
}

export {createSupplier, getAllSupplier, editSupplierById, deleteSupplierById};