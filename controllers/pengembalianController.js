import prisma from "../config/prisma.js";

// CREATE PENGEMBALIAN
const createPengembalian = async(req,res)=>{
    try{
        const {
            peminjaman_id,
            kondisi_barang,
            bukti_pengembalian,
            catatan
        } = req.body;
        if(!peminjaman_id || !kondisi_barang){
            return res.status(400).json({
                message:"Peminjaman dan kondisi barang wajib diisi"
            });
        };
        const kondisiValid = [
            "baik",
            "rusak_ringan",
            "rusak_berat"
        ];
        if(!kondisiValid.includes(kondisi_barang)){
            return res.status(400).json({
                message:"Kondisi barang tidak valid"
            });
        };
        // cek peminjaman
        const peminjaman = await prisma.peminjaman.findUnique({
            where:{
                id:Number(peminjaman_id)
            },
            include:{
                barang:true,
                pengembalian:true
            }
        });
        if(!peminjaman){
            return res.status(404).json({
                message:"Peminjaman tidak ditemukan"
            });
        };
        // sudah dikembalikan
        if(peminjaman.pengembalian){
            return res.status(400).json({
                message:"Barang sudah dikembalikan"
            });
        }
        const result = await prisma.$transaction([
            // tambah stok barang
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
            // update status peminjaman
            prisma.peminjaman.update({
                where:{
                    id:peminjaman.id
                },
                data:{
                    status:"dikembalikan"
                }
            }),
            // insert pengembalian
            prisma.pengembalian.create({
                data:{
                    peminjaman_id:peminjaman.id,
                    tanggal_pengembalian:new Date(),
                    kondisi_barang,
                    bukti_pengembalian,
                    catatan
                }
            })
        ]);
        res.status(201).json({
            message:"Pengembalian berhasil",
            data:result[2]
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            message:"Server error"
        });
    }
};
// GET ALL PENGEMBALIAN
const getAllPengembalian = async(req,res)=>{
    try{
        const data = await prisma.pengembalian.findMany({
            include:{
                peminjaman:{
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
                    }
                }
            },
            orderBy:{
                tanggal_pengembalian:"desc"
            }
        });
        res.json({
            message:"Data pengembalian",
            data
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            message:"Server error"
        });
    }
};

// GET DETAIL PENGEMBALIAN
const getPengembalianById = async(req,res)=>{
    try{
        const id = Number(req.params.id);
        const data = await prisma.pengembalian.findUnique({
            where:{
                id
            },
            include:{
                peminjaman:{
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
                },
            },
        });
        if(!data){
            return res.status(404).json({
                message:"Pengembalian tidak ditemukan"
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

// DELETE PENGEMBALIAN
const deletePengembalian = async(req,res)=>{
    try{
        const id = Number(req.params.id);
        const pengembalian = await prisma.pengembalian.findUnique({
            where:{
                id
            },
            include:{
                peminjaman:true
            }
        });
        if(!pengembalian){
            return res.status(404).json({
                message:"Pengembalian tidak ditemukan"
            });
        };
        await prisma.$transaction([
            // kurangi stok kembali
            prisma.barang.update({
                where:{
                    id:pengembalian.peminjaman.barang_id
                },
                data:{
                    jumlah:{
                        decrement:pengembalian.peminjaman.jumlah
                    }
                }
            }),
            // ubah status kembali
            prisma.peminjaman.update({
                where:{
                    id:pengembalian.peminjaman_id
                },
                data:{
                    status:"dipinjam"
                }
            }),
            prisma.pengembalian.delete({
                where:{
                    id
                }
            })
        ]);
        res.json({
            message:"Data pengembalian berhasil dihapus"
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            message:"Server error"
        });
    }
};

export{
    createPengembalian,
    getAllPengembalian,
    getPengembalianById,
    deletePengembalian

};