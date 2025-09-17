import PostHogClient from "@/components/posthogclient";
import { cookies } from "next/headers";
import { cache } from "react";
import { uuidv7 } from "uuidv7";

export const generateId = cache(() => {
    const id = uuidv7();
    return id;
});

export async function getPHFeatureFlags() {
    const posthog = PostHogClient();
    const distinctId = await getDistinctId();
    const flags = await posthog.getAllFlags(distinctId);

    // await posthog.shutdown();

    return flags;
}

export async function getDistinctId() {
    let distinct_id = "";
    const phProjectAPIKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const phCookieName = `ph_${phProjectAPIKey}_posthog`;
    const cookieStore = cookies();
    const phCookie = cookieStore.get(phCookieName);

    if (phCookie) {
        const phCookieParsed = JSON.parse(phCookie.value);
        distinct_id = phCookieParsed.distinct_id;
    }
    if (!distinct_id) {
        distinct_id = generateId();
    }

    return distinct_id;
}

export async function getPHFeatureFlagByKey(flagKey) {
    const posthog = PostHogClient();
    const distinctId = await getDistinctId();
    const flagValue = await posthog.getFeatureFlag(flagKey, distinctId);

    // await posthog.shutdown();

    return flagValue ?? "";
}

export async function getBootstrapData() {
    const distinctId = await getDistinctId();
    const flags = await getPHFeatureFlags();
    const bootstrap = {
        distinctID: distinctId,
        featureFlags: flags
    };

    return bootstrap;
}
