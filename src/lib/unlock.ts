/** Set NEXT_PUBLIC_UNLOCK_ALL=true only for a review build. Store builds leave it unset. */
export const UNLOCK_ALL = process.env.NEXT_PUBLIC_UNLOCK_ALL === "true";

/**
 * NEXT_PUBLIC_UNLOCK_MODE=xu is the iPhone App Store rule: nothing is bought, nothing is free
 * except the first two topics. Every other topic and level opens by finishing the one before it
 * and spending xu earned while studying. Unset keeps the original web rules.
 */
export const XU_UNLOCK = process.env.NEXT_PUBLIC_UNLOCK_MODE === "xu";

/** Preview builds: NEXT_PUBLIC_OPEN_READY=true opens every finished (ready) topic on the map without finishing the one before. */
export const OPEN_READY = process.env.NEXT_PUBLIC_OPEN_READY === "true";
