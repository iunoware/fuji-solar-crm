export async function getInstagramProfile(platformUserId: string) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v23.0/${platformUserId}?fields=name,username&access_token=${process.env.META_PAGE_ACCESS_TOKEN}`,
    );

    const data = await response.json();

    return {
      username: data.username || null,
      displayName: data.name || null,
    };
  } catch (error) {
    console.error("Failed to fetch Instagram profile:", error);

    return {
      username: null,
      displayName: null,
    };
  }
}

export async function getFacebookProfile(platformUserId: string) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v23.0/${platformUserId}?fields=first_name,last_name,profile_pic&access_token=${process.env.FACEBOOK_ACCESS_TOKEN}`,
    );

    const data = await response.json();

    return {
      username: null,
      displayName:
        `${data.first_name || ""} ${data.last_name || ""}`.trim() || null,
    };
  } catch (error) {
    console.error("Failed to fetch Facebook profile:", error);

    return {
      username: null,
      displayName: null,
      profilePicture: null,
    };
  }
}
