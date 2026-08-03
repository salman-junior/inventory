import prisma from '../config/prisma.js'

const createBarang = async (req, res) => {
    try {
        const {nama, merk, gambar, harga, jumlah, kategori, satuan, supplier_id, kode_barang} = req.body;
        const validKategori = ["Elektronik", "ATK", "Furniture", "Lainnya"];
        const validSatuan = ["pcs", "kg", "liter"];
        
        if(!nama || !merk || harga == null || jumlah == null || !kategori || !satuan || !supplier_id || !kode_barang){
            return res.status(400).json({
                message: "Semua Field Wajib Diisi"
            });
        }
        if (!validKategori.includes(kategori)){
            return res.status(400).json({
                error : `kategori tidak valid. Gunakan Kategori berikut : ${validKategori.join(", ")}`
            });
        }
        if(!validSatuan.includes(satuan)){
            return res.status(400).json({
                error: `Satuan tidak valid, gunakan satuan berikut : ${validSatuan.join(", ")}`
            });
        }

        const namaBarang = nama.trim();
        const merkBarang = nama.trim();
        const hargaInt = Number(harga);
        const jumlahInt = Number(jumlah);
        const supplierIdInt = Number(supplier_id);

         if (
            isNaN(hargaInt) ||
            isNaN(jumlahInt) ||
            isNaN(supplierIdInt)
        ) {
            return res.status(400).json({
                message: "Harga, jumlah, dan supplier_id harus berupa angka"
            });
        }
        if (hargaInt <= 0 || jumlahInt <= 0) {
            return res.status(400).json({
                message: "Harga dan jumlah tidak boleh negatif"
            });
        }
        const kodeBarang = kode_barang.trim().toUpperCase();
        const validKode_barang = await prisma.barang.findUnique({
            where: {
                kode_barang
            }
        })
        if(validKode_barang){
            return res.status(400).json({
                message : "Kode Barang Sudah Digunakan"
            })
        };
         const supplier = await prisma.supplier.findUnique({
            where: {
                id: supplierIdInt
            }
        });
         if (!supplier) {
            return res.status(404).json({
                message: "Supplier tidak ditemukan"
            });
        }

        const barang = await prisma.barang.create({
            data : {
                nama:namaBarang,
                kode_barang: kodeBarang,
                merk: merkBarang,
                gambar: gambar || null,
                harga: hargaInt,
                jumlah: jumlahInt,
                kategori,
                satuan,
                supplier_id: supplierIdInt
            },
            include: {
                supplier: true
            }
        });

        return res.status(201).json({
            message: "Barang Berhasil dibuat",
            data:{
                id: barang.id,
                kode_barang: barang.kode_barang,
                nama: barang.nama,
                merk: barang.merk,
                harga: barang.harga,
                jumlah: barang.jumlah,
                kategori: barang.kategori,
                satuan: barang.satuan,
                supplier: barang.supplier.nama
            }
        });

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message : "internal server eror"
        });
    }
}

const getAllBarang = async (req, res) => {
    try {
        const barang = await prisma.barang.findMany({
            select : {
                id: true,
                kode_barang: true,
                nama: true,
                merk: true,
                harga: true,
                jumlah: true,
                satuan: true,
                supplier: {
                    select: {
                        nama: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        return res.status(200).json({
        message: "Berhasil mengambil data barang",
        data: barang
    })
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
}

const getBarangById = async (req,res) => {
    try {
        const id = Number(req.params.id);
        const barang = await prisma.barang.findUnique({
            where: {
                id
            },
            select: {
                id: true,
                nama: true,
                kode_barang: true,
                merk: true,
                gambar: true,
                harga: true,
                jumlah: true,
                satuan: true
            }
        });
        if(!barang){
            return res.status(404).json({
                message: "Barang Tidak Ditemukan"
            })
        }
        return res.status(200).json({
            message: "user ditemukan",
            data: barang
        })
    } catch (error) {
        return console.error(error);
    }
}

const deleteBarang = async (req, res) =>{
    const id = Number(req.params.id);

    const validId = await prisma.barang.findUnique({
        where : {
            id
        }
    });
    if(!validId){
        return res.status(505).json({
            message: `Barang dengna ID ${id} Tidak Ditemukan`
        })
    };
    const barang = await prisma.barang.delete({
        where: {
            id
        }
    });
    return res.status(200).json({
        message: "Barang Berhasil dihapus"
    })
}

const editBarangById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validasi ID
        if (isNaN(id)) {
            return res.status(400).json({
                message: "ID barang tidak valid"
            });
        }

        // Cek barang tersedia
        const validBarang = await prisma.barang.findUnique({
            where: {
                id
            }
        });

        if (!validBarang) {
            return res.status(404).json({
                message: `Barang dengan ID ${id} tidak ditemukan`
            });
        }


        const {
            nama,
            merk,
            gambar,
            harga,
            jumlah,
            kategori,
            satuan,
            supplier_id,
            kode_barang
        } = req.body;


        // Validasi field wajib (karena PUT)
        if (
            !nama ||
            !merk ||
            !kode_barang ||
            harga == null ||
            jumlah == null ||
            !kategori ||
            !satuan ||
            !supplier_id
        ) {
            return res.status(400).json({
                message: "Semua field wajib diisi"
            });
        }


        // Trim string
        const namaBarang = nama.trim();
        const merkBarang = merk.trim();
        const kodeBarang = kode_barang.trim().toUpperCase();


        if (!namaBarang || !merkBarang || !kodeBarang) {
            return res.status(400).json({
                message: "Nama, merk, dan kode barang tidak boleh kosong"
            });
        }


        // Validasi kategori dan satuan
        const validKategori = [
            "Elektronik",
            "ATK",
            "Furniture",
            "Lainnya"
        ];

        const validSatuan = [
            "pcs",
            "kg",
            "liter"
        ];


        if (!validKategori.includes(kategori)) {
            return res.status(400).json({
                message: `Kategori harus salah satu dari: ${validKategori.join(", ")}`
            });
        }


        if (!validSatuan.includes(satuan)) {
            return res.status(400).json({
                message: `Satuan harus salah satu dari: ${validSatuan.join(", ")}`
            });
        }


        // Konversi angka
        const hargaInt = Number(harga);
        const jumlahInt = Number(jumlah);
        const supplierIdInt = Number(supplier_id);


        if (
            isNaN(hargaInt) ||
            isNaN(jumlahInt) ||
            isNaN(supplierIdInt)
        ) {
            return res.status(400).json({
                message: "Harga, jumlah, dan supplier_id harus berupa angka"
            });
        }


        if (hargaInt <= 0 || jumlahInt < 0) {
            return res.status(400).json({
                message: "Harga harus lebih dari 0 dan jumlah tidak boleh negatif"
            });
        }


        // Cek kode barang duplicate
        const kodeExist = await prisma.barang.findFirst({
            where: {
                kode_barang: kodeBarang,
                NOT: {
                    id
                }
            }
        });


        if (kodeExist) {
            return res.status(400).json({
                message: "Kode barang sudah digunakan"
            });
        }


        // Cek supplier
        const supplier = await prisma.supplier.findUnique({
            where: {
                id: supplierIdInt
            }
        });


        if (!supplier) {
            return res.status(404).json({
                message: "Supplier tidak ditemukan"
            });
        }


        // Update barang
        const updatedBarang = await prisma.barang.update({
            where: {
                id
            },
            data: {
                nama: namaBarang,
                merk: merkBarang,
                kode_barang: kodeBarang,
                gambar: gambar || null,
                harga: hargaInt,
                jumlah: jumlahInt,
                kategori,
                satuan,
                supplier_id: supplierIdInt
            },
            include: {
                supplier: {
                    select: {
                        nama: true
                    }
                }
            }
        });


        return res.status(200).json({
            message: "Barang berhasil diperbarui",
            data: updatedBarang
        });


    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export {createBarang, deleteBarang, getBarangById, getAllBarang, editBarangById};