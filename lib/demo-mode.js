export function isDemoEnabled() {
  return process.env.NODE_ENV === "development" || process.env.DRIVESKILLS_PUBLIC_DEMO === "1"
}
