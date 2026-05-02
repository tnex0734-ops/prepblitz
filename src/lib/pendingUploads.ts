// Simple in-memory pending uploads queue used to hand files from the
// Tools pages into a freshly-created Session.
let pending: File[] = [];

export function setPendingUploads(files: File[]) {
  pending = files;
}

export function consumePendingUploads(): File[] {
  const out = pending;
  pending = [];
  return out;
}

export function hasPendingUploads() {
  return pending.length > 0;
}
