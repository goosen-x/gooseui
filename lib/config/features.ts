// Preview is a production-mode build that also shows work in progress.
export const PREVIEW = process.env.NEXT_PUBLIC_DEPLOY_ENV === "preview"
/** Draft blocks, labs and screenshots of our sites: local and preview only. */
export const LABS_ENABLED = process.env.NODE_ENV !== "production" || PREVIEW

/** Local projects and the matching iframe share a single release switch. */
export const BUILDER_ENABLED = LABS_ENABLED
