import { highlightLandingSamples } from '#lib/server/landing-samples.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({ samples: await highlightLandingSamples() });
