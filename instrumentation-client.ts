import { config } from "zod/v4/core";

// Set the docs app's policy before GenUI creates the catalog. Interpreted
// validators avoid a new Function() probe under a strict script policy.
// Keep this host policy out of the library and installable registry.
config({ jitless: true });
