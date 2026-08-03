import prisma from '../config/prisma.js'

const createPeminjaman = async (req, res) => {
    try {

        // =====================================
        // 1. USER YANG LOGIN DARI JWT
        // =====================================

        const user_id = Number(req.user?.userId);


        if (!user_id || !Number.isInteger(user_id)) {
            return res.status(401).json({
                success: false,
                message: "User tidak teridentifikasi. Silakan login kembali."
            });
        }


        // =====================================
        // 2. AMBIL DATA DARI BODY
        // =====================================

        const {
            barang_id,
            jumlah,
            keterangan
        } = req.body;


        // =====================================
        // 3. VALIDASI INPUT
        // =====================================

        if (!barang_id || !jumlah) {
            return res.status(400).json({
                success: false,
                message: "Barang dan jumlah wajib diisi"
            });
        }


        const barangId = Number(barang_id);
        const jumlahPinjam = Number(jumlah);


        // Validasi ID barang

        if (!Number.isInteger(barangId) || barangId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID barang tidak valid"
            });
        }


        // Validasi jumlah

        if (!Number.isInteger(jumlahPinjam) || jumlahPinjam <= 0) {
            return res.status(400).json({
                success: false,
                message: "Jumlah peminjaman harus berupa angka lebih dari 0"
            });
        }


        // =====================================
        // 4. CEK USER
        // =====================================

        const user = await prisma.user.findUnique({
            where: {
                id: user_id
            }
        });


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User tidak ditemukan"
            });
        }


        // =====================================
        // 5. CEK BARANG
        // =====================================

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


        // =====================================
        // 6. CEK STOK
        // =====================================

        if (barang.jumlah < jumlahPinjam) {
            return res.status(400).json({
                success: false,
                message: `Stok barang tidak mencukupi. Stok tersedia: ${barang.jumlah}`
            });
        }


        // =====================================
        // 7. CEK PEMINJAMAN AKTIF USER
        // =====================================

        const peminjamanAktif = await prisma.peminjaman.findFirst({
            where: {
                user_id: user_id,
                status: "dipinjam"
            }
        });


        if (peminjamanAktif) {
            return res.status(400).json({
                success: false,
                message: "Anda masih memiliki peminjaman yang belum dikembalikan"
            });
        }


        // =====================================
        // 8. TRANSACTION
        // =====================================

        const result = await prisma.$transaction(async (tx) => {

            // Kurangi stok barang

            await tx.barang.update({
                where: {
                    id: barangId
                },
                data: {
                    jumlah: {
                        decrement: jumlahPinjam
                    }
                }
            });


            // Buat peminjaman

            const peminjaman = await tx.peminjaman.create({
                data: {
                    user_id: user_id,
                    barang_id: barangId,
                    jumlah: jumlahPinjam,
                    tanggal_peminjaman: new Date(),
                    status: "dipinjam",
                    keterangan: keterangan || null
                },

                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    },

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


            return peminjaman;
        });


        // =====================================
        // 9. RESPONSE
        // =====================================

        return res.status(201).json({
            success: true,
            message: "Peminjaman berhasil dibuat",
            data: result
        });


    } catch (error) {

        console.error("Create Peminjaman Error:", error);


        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });

    }
};
const getAllPeminjaman = async(req,res)=>{

    try{

        const data = await prisma.peminjaman.findMany({

            include:{
                user:{
                    select:{
                        id:true,
                        name:true,
                        email:true
                    }
                },

                barang:{
                    select:{
                        id:true,
                        nama:true,
                        merk:true
                    }
                }
            },

            orderBy:{
                tanggal_peminjaman:"desc"
            }
        });



        res.json({
            message:"Data peminjaman",
            data
        });



    }catch(error){

        console.log(error);

        res.status(500).json({
            message:"Server error"
        });

    }

};
// GET DETAIL PEMINJAMAN
const getPeminjamanById = async(req,res)=>{
    try{
        const id = Number(req.params.id);
        const data = await prisma.peminjaman.findUnique({
            where:{
                id
            },
            include:{
                user:{
                    select:{
                        id:true,
                        name:true,
                        email:true
                    }
                },
                barang:true
            }
        });
        if(!data){
            return res.status(404).json({
                message:"Peminjaman tidak ditemukan"
            });
        }
        res.json({
            data
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            message:"Server error"
        });
    }
};
// DELETE PEMINJAMAN
const deletePeminjaman = async(req,res)=>{
    try{
        const id = Number(req.params.id);
        const peminjaman = await prisma.peminjaman.findUnique({
            where:{
                id
            }
        });
        if(!peminjaman){
            return res.status(404).json({
                message:"Peminjaman tidak ditemukan"
            });
        }
        // sudah dikembalikan
        if(peminjaman.tanggal_kembali){
            return res.status(400).json({
                message:"Peminjaman sudah dikembalikan"
            });
        }
        await prisma.$transaction([
            // kembalikan stok
            prisma.barang.update({
                where:{
                    id:peminjaman.barang_id
                },
                data:{
                    jumlah:{
                        increment:peminjaman.jumlah
                    }
                }
            }),
            prisma.peminjaman.delete({

                where:{
                    id
                }
            })
        ]);
        res.json({
            message:"Peminjaman berhasil dibatalkan"
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            message:"Server error"
        });
    }
};

export {
    createPeminjaman,
    getAllPeminjaman,
    getPeminjamanById,
    deletePeminjaman
};