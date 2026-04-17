import { DEFAULT_PROFILE, type SavedProfile } from "@wayfare/shared";

const PROFILE_KEY = "wayfare.profile";

export async function getStoredProfile() {
  const result = await chrome.storage.sync.get(PROFILE_KEY);
  return (result[PROFILE_KEY] as SavedProfile | undefined) ?? DEFAULT_PROFILE;
}

export async function saveStoredProfile(profile: SavedProfile) {
  await chrome.storage.sync.set({
    [PROFILE_KEY]: profile,
  });
  return profile;
}
