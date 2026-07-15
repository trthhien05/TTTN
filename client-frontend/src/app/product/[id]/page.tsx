import React from 'react'
import { getProductDetail } from '@/lib/api'
import ProductClient from '@/app/product/[id]/ProductClient'
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const productDetail = await getProductDetail(id)

  if (!productDetail) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-black mb-4">404</h1>
          <p className="text-gray-500 uppercase tracking-widest text-xs font-bold">Không tìm thấy sản phẩm</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <ProductClient productDetail={productDetail} />
      <Footer />
    </main>
  )
}
