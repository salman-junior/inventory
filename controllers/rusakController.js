import prisma from "../config/prisma.js";


// =====================================================
// CREATE RUSAK
// =====================================================

const createRusak = async (req, res) => {
    try {

        const {
            barang_id,
            jumlah,
            status,
            tanggal_rusak,
            bukti,
            keterangan
        } = req.body;


        // ==========================================
        // VALIDASI INPUT
        // ==========================================

        if (!barang_id || !jumlah || !status || !tanggal_rusak) {
            return res.status(400).json({
                success: false,
                message: "barang_id, jumlah, status, dan tanggal_rusak wajib diisi"
            });
        }


        const barangId = Number(barang_id);
        const jumlahRusak = Number(jumlah);


        if (!Number.isInteger(barangId) || barangId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID barang tidak valid"
            });
        }


        if (!Number.isInteger(jumlahRusak) || jumlahRusak <= 0) {
            return res.status(400).json({
                success: false,
                message: "Jumlah barang rusak harus lebih dari 0"
            });
        }


        // ==========================================
        // VALIDASI STATUS
        // ==========================================

        const validStatus = [
            "Ringan",
            "Parah"
        ];


        if (!validStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status harus Ringan atau Parah"
            });
        }


        // ==========================================
        // VALIDASI TANGGAL
        // ==========================================

        const tanggalRusak = new Date(tanggal_rusak);


        if (isNaN(tanggalRusak.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Format tanggal_rusak tidak valid"
            });
        }


        // ==========================================
        // CEK BARANG
        // ==========================================

        const barang = await prisma.barang.findUnique({
            where: {
                id: barangId
            }
        });


        if (!barang) {
            return res.status(404).json({
                success: false,
                message: "Barang tidak ditemukan"
            });
        }


        // ==========================================
        // CEK JUMLAH BARANG
        // ==========================================

        if (barang.jumlah < jumlahRusak) {
            return res.status(400).json({
                success: false,
                message: `Jumlah barang rusak melebihi stok. Stok tersedia: ${barang.jumlah}`
            });
        }


        // ==========================================
        // TRANSACTION
        // ==========================================

        const result = await prisma.$transaction(async (tx) => {

            // Kurangi stok barang

            await tx.barang.update({
                where: {
                    id: barangId
                },
                data: {
                    jumlah: {
                        decrement: jumlahRusak
                    }
                }
            });


            // Buat data rusak

            const rusak = await tx.rusak.create({
                data: {
                    barang_id: barangId,
                    jumlah: jumlahRusak,
                    status: status,
                    tanggal_rusak: tanggalRusak,
                    bukti: bukti || null,
                    keterangan: keterangan || null
                },

                include: {
                    barang: {
                        select: {
                            id: true,
                            kode_barang: true,
                            nama: true,
                            merk: true,
                            jumlah: true,
                            satuan: true
                        }
                    }
                }
            });


            return rusak;
        });


        // ==========================================
        // RESPONSE
        // ==========================================

        return res.status(201).json({
            success: true,
            message: "Data barang rusak berhasil dibuat",
            data: result
        });


    } catch (error) {

        console.error("Create Rusak Error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};



// =====================================================
// GET ALL RUSAK
// =====================================================

const getAllRusak = async (req, res) => {
    try {

        const rusak = await prisma.rusak.findMany({
            include: {
                barang: {
                    select: {
                        id: true,
                        kode_barang: true,
                        nama: true,
                        merk: true,
                        satuan: true
                    }
                }
            },

            orderBy: {
                tanggal_rusak: "desc"
            }
        });


        return res.status(200).json({
            success: true,
            message: "Data barang rusak berhasil diambil",
            data: rusak
        });


    } catch (error) {

        console.error("Get All Rusak Error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};



// =====================================================
// GET RUSAK BY ID
// =====================================================

const getRusakById = async (req, res) => {
    try {

        const id = Number(req.params.id);


        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID barang rusak tidak valid"
            });
        }


        const rusak = await prisma.rusak.findUnique({
            where: {
                id: id
            },

            include: {
                barang: {
                    select: {
                        id: true,
                        kode_barang: true,
                        nama: true,
                        merk: true,
                        jumlah: true,
                        satuan: true
                    }
                }
            }
        });


        if (!rusak) {
            return res.status(404).json({
                success: false,
                message: "Data barang rusak tidak ditemukan"
            });
        }


        return res.status(200).json({
            success: true,
            message: "Detail barang rusak berhasil diambil",
            data: rusak
        });


    } catch (error) {

        console.error("Get Rusak By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};



// =====================================================
// UPDATE RUSAK
// =====================================================

const editRusak = async (req, res) => {
    try {

        const id = Number(req.params.id);


        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID barang rusak tidak valid"
            });
        }


        // ==========================================
        // CEK DATA RUSAK
        // ==========================================

        const rusakLama = await prisma.rusak.findUnique({
            where: {
                id: id
            }
        });


        if (!rusakLama) {
            return res.status(404).json({
                success: false,
                message: "Data barang rusak tidak ditemukan"
            });
        }


        const {
            jumlah,
            status,
            tanggal_rusak,
            bukti,
            keterangan
        } = req.body;


        // ==========================================
        // DATA UPDATE
        // ==========================================

        const dataUpdate = {};


        // ==========================================
        // UPDATE JUMLAH
        // ==========================================

        if (jumlah !== undefined) {

            const jumlahBaru = Number(jumlah);


            if (!Number.isInteger(jumlahBaru) || jumlahBaru <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Jumlah harus berupa angka lebih dari 0"
                });
            }


            dataUpdate.jumlah = jumlahBaru;
        }


        // ==========================================
        // UPDATE STATUS
        // ==========================================

        if (status !== undefined) {

            const validStatus = [
                "Ringan",
                "Parah"
            ];


            if (!validStatus.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Status harus Ringan atau Parah"
                });
            }


            dataUpdate.status = status;
        }


        // ==========================================
        // UPDATE TANGGAL
        // ==========================================

        if (tanggal_rusak !== undefined) {

            const tanggal = new Date(tanggal_rusak);


            if (isNaN(tanggal.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Format tanggal_rusak tidak valid"
                });
            }


            dataUpdate.tanggal_rusak = tanggal;
        }


        // ==========================================
        // UPDATE BUKTI
        // ==========================================

        if (bukti !== undefined) {
            dataUpdate.bukti = bukti;
        }


        // ==========================================
        // UPDATE KETERANGAN
        // ==========================================

        if (keterangan !== undefined) {
            dataUpdate.keterangan = keterangan;
        }


        // ==========================================
        // UPDATE DATABASE
        // ==========================================

        const rusakUpdated = await prisma.rusak.update({
            where: {
                id: id
            },

            data: dataUpdate,

            include: {
                barang: {
                    select: {
                        id: true,
                        kode_barang: true,
                        kode_barang: true,
                        nama: true,
                        merk: true,
                        jumlah: true,
                        satuan: true
                    }
                }
            }
        });


        return res.status(200).json({
            success: true,
            message: "Data barang rusak berhasil diperbarui",
            data: rusakUpdated
        });


    } catch (error) {

        console.error("Edit Rusak Error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};



// =====================================================
// DELETE RUSAK
// =====================================================

const deleteRusak = async (req, res) => {
    try {

        const id = Number(req.params.id);


        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID barang rusak tidak valid"
            });
        }


        // ==========================================
        // CEK DATA
        // ==========================================

        const rusak = await prisma.rusak.findUnique({
            where: {
                id: id
            }
        });


        if (!rusak) {
            return res.status(404).json({
                success: false,
                message: "Data barang rusak tidak ditemukan"
            });
        }


        // ==========================================
        // TRANSACTION
        // ==========================================

        await prisma.$transaction(async (tx) => {

            // Hapus data rusak

            await tx.rusak.delete({
                where: {
                    id: id
                }
            });


            // Kembalikan stok barang

            await tx.barang.update({
                where: {
                    id: rusak.barang_id
                },
                data: {
                    jumlah: {
                        increment: rusak.jumlah
                    }
                }
            });

        });


        return res.status(200).json({
            success: true,
            message: "Data barang rusak berhasil dihapus dan stok barang dikembalikan"
        });


    } catch (error) {

        console.error("Delete Rusak Error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};


export {
    createRusak,
    getAllRusak,
    getRusakById,
    editRusak,
    deleteRusak
};