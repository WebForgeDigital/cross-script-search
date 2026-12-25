import { armenian } from "./armenian";
import { russian } from "./russian";
import { latin } from "./latin";

export { armenian, russian, latin };

export { createProfileRegistry } from "./registry";

export const defaultProfiles = Object.freeze([armenian, russian, latin]);
