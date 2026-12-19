// Preview is a production-mode build. Draft registry entries stay private.
export const PREVIEW = process.env.NEXT_PUBLIC_DEPLOY_ENV === "preview"
export const BLOCKS_ENABLED = process.env.NODE_ENV !== "production" || PREVIEW
