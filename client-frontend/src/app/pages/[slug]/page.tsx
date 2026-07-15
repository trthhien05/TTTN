"use client"

import { useParams } from "next/navigation"
import { useTranslation } from "@/lib/i18n/useTranslation"

export default function StaticPage() {
  const { t } = useTranslation()
  const params = useParams()
  const slug = params.slug

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 text-center">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl font-black text-black uppercase mb-4">
          PAGE: {slug}
        </h1>
        <p className="text-gray-500 font-medium">
          {t('stubs.static_desc')}
        </p>
      </div>
    </div>
  )
}
