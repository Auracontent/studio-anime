// Monde de « Nour et le pain » (fiction du quotidien) : fournil de village + rue du matin (library/fournil.js).
import { buildFournil } from '../library/fournil.js';
export async function buildWorld(ctx) { return buildFournil(ctx, { seed: 3011 }); }
