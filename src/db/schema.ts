/**
 * LOCAUX LOCO — schéma PostgreSQL (Phase 1 plateforme officielle)
 * Tables Better Auth + domaine métier.
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "locataire",
  "proprietaire",
  "gestionnaire",
  "admin",
]);

export const listingStatusEnum = pgEnum("listing_status", [
  "brouillon",
  "en_attente",
  "active",
  "suspendue",
  "louee",
  "expiree",
  "retiree",
]);

export const animauxEnum = pgEnum("animaux_statut", ["oui", "non", "non_precise"]);

export type TypeLogement =
  | "appartement"
  | "maison"
  | "duplex"
  | "chalet"
  | "chambre"
  | "condo";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  role: userRoleEnum("role").notNull().default("locataire"),
  phone: text("phone"),
  locale: text("locale").notNull().default("fr-CA"),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const listing = pgTable(
  "listing",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    titre: text("titre").notNull(),
    description: text("description"),
    typeLogement: text("type_logement").$type<TypeLogement | null>(),
    loyerMensuelCad: integer("loyer_mensuel_cad"),
    chambres: integer("chambres"),
    sallesDeBain: integer("salles_de_bain"),
    superficieM2: integer("superficie_m2"),
    ville: text("ville"),
    mrcRegion: text("mrc_region"),
    codePostal: text("code_postal"),
    adresseApprox: text("adresse_approx"),
    animauxStatut: animauxEnum("animaux_statut").notNull().default("non_precise"),
    stationnement: boolean("stationnement"),
    cour: boolean("cour"),
    meuble: boolean("meuble"),
    servicesInclus: jsonb("services_inclus").$type<string[]>().default([]),
    equipements: jsonb("equipements").$type<string[]>().default([]),
    photos: jsonb("photos").$type<string[]>().default([]),
    disponibleLe: text("disponible_le"),
    dureeBail: text("duree_bail"),
    statut: listingStatusEnum("statut").notNull().default("brouillon"),
    vues: integer("vues").notNull().default(0),
    estDemo: boolean("est_demo").notNull().default(false),
    sourceNom: text("source_nom"),
    sourceUrl: text("source_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => [
    index("listing_statut_idx").on(t.statut),
    index("listing_ville_idx").on(t.ville),
    index("listing_owner_idx").on(t.ownerId),
    index("listing_loyer_idx").on(t.loyerMensuelCad),
  ],
);

export const favorite = pgTable(
  "favorite",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("favorite_user_listing_uidx").on(t.userId, t.listingId)],
);

export const conversation = pgTable(
  "conversation",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    locataireId: text("locataire_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    proprietaireId: text("proprietaire_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("conversation_parties_uidx").on(t.listingId, t.locataireId, t.proprietaireId),
  ],
);

export const message = pgTable(
  "message",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("message_conversation_idx").on(t.conversationId)],
);

export const auditLog = pgTable("audit_log", {
  id: text("id").primaryKey(),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof user.$inferSelect;
export type Listing = typeof listing.$inferSelect;
export type Favorite = typeof favorite.$inferSelect;
