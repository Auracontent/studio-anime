// Monde de « La fausse façade de la rue La Fayette » : rue parisienne, façade à fenêtres vides, puits de 17 m, tunnel du RER B,
// vue en coupe, ciel de Paris, rue Quincampoix (library/facade.js).
import { buildFacade } from '../library/facade.js';
export async function buildWorld(ctx) { return buildFacade(ctx, { seed: 145 }); }
