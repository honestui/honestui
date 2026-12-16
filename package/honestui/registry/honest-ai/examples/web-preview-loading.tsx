import { WebPreview } from "@/registry/honest-ai/ai/web-preview"

export default function WebPreviewLoading() {
  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url="http://localhost:5173/checkout"
        title="Checkout page preview"
        showOpenInNewTab={false}
        srcDoc=""
        status="loading"
        labels={{ loading: "Building the checkout page" }}
        height={240}
      />
    </div>
  )
}
